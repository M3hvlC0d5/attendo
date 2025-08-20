import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../lib/auth';
import multer from 'multer';
import { parse } from 'csv-parse';

const upload = multer({ storage: multer.memoryStorage() });
export const router = Router();

// Public check-in by email
router.post('/check-in', async (req, res) => {
	const { email, eventId, sessionIndex } = req.body as { email: string; eventId: string; sessionIndex?: number };
	if (!email || !eventId) return res.status(400).json({ message: 'Missing email or eventId' });
	const participant = await prisma.participant.findFirst({ where: { email, eventId } });
	if (!participant) return res.status(404).json({ message: 'Participant not found for this event' });
	const session = sessionIndex
		? await prisma.session.findFirst({ where: { eventId, index: sessionIndex } })
		: await prisma.session.findFirst({ where: { eventId }, orderBy: { index: 'asc' } });
	if (!session) return res.status(400).json({ message: 'No sessions configured' });
	try {
		await prisma.attendance.create({ data: { participantId: participant.id, sessionId: session.id } });
		return res.json({ ok: true });
	} catch (e: any) {
		if (e.code === 'P2002') return res.json({ ok: true });
		throw e;
	}
});

// Authenticated endpoints below
router.use(requireAuth);

// List participants for an event
router.get('/', async (req, res) => {
	const { eventId } = req.query as { eventId?: string };
	if (!eventId) return res.status(400).json({ message: 'eventId required' });
	const participants = await prisma.participant.findMany({ where: { eventId }, orderBy: { name: 'asc' } });
	res.json(participants);
});

// Add participant manually
router.post('/', async (req, res) => {
	const { name, email, eventId } = req.body as { name: string; email: string; eventId: string };
	if (!name || !email || !eventId) return res.status(400).json({ message: 'Missing fields' });
	const p = await prisma.participant.upsert({
		where: { email_eventId: { email, eventId } },
		update: { name },
		create: { name, email, eventId }
	});
	res.status(201).json(p);
});

// Update participant
router.patch('/:id', async (req, res) => {
	const id = req.params.id;
	const { name, email } = req.body as { name?: string; email?: string };
	const p = await prisma.participant.update({ where: { id }, data: { name, email } });
	res.json(p);
});

// Delete participant
router.delete('/:id', async (req, res) => {
	const id = req.params.id;
	await prisma.participant.delete({ where: { id } });
	res.json({ ok: true });
});

// Import CSV
router.post('/import', upload.single('file'), async (req, res) => {
	const { eventId, merge } = req.body as { eventId: string; merge?: string };
	if (!eventId) return res.status(400).json({ message: 'eventId required' });
	if (!req.file) return res.status(400).json({ message: 'CSV file required' });
	const shouldMerge = merge === 'true' || merge === '1';
	const csv = req.file.buffer.toString('utf-8');
	const records: Array<{ name: string; email: string }> = [];
	await new Promise<void>((resolve, reject) => {
		parse(
			csv,
			{ columns: true, trim: true, skip_empty_lines: true },
			(err, rows: any[]) => {
				if (err) return reject(err);
				for (const row of rows) {
					if (row.email && row.name) records.push({ name: row.name, email: row.email });
				}
				resolve();
			}
		);
	});
	if (!shouldMerge) {
		await prisma.participant.deleteMany({ where: { eventId } });
	}
	for (const r of records) {
		await prisma.participant.upsert({
			where: { email_eventId: { email: r.email, eventId } },
			update: { name: r.name },
			create: { name: r.name, email: r.email, eventId }
		});
	}
	res.json({ imported: records.length });
});