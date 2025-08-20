import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../lib/auth';
import dayjs from 'dayjs';

export const router = Router();

router.use(requireAuth);

router.get('/', async (_req, res) => {
	const events = await prisma.event.findMany({ orderBy: { createdAt: 'desc' } });
	res.json(events);
});

router.post('/', async (req, res) => {
	const { name, startDate, sessionCount } = req.body as { name: string; startDate: string; sessionCount: number };
	if (!name || !startDate || !sessionCount) return res.status(400).json({ message: 'Missing fields' });
	const event = await prisma.event.create({ data: { name, startDate: new Date(startDate), sessionCount } });
	// Generate sessions by day index
	const sessionsData = Array.from({ length: sessionCount }).map((_, i) => ({
		index: i + 1,
		date: dayjs(startDate).add(i, 'day').toDate(),
		eventId: event.id
	}));
	await prisma.session.createMany({ data: sessionsData });
	res.status(201).json(event);
});

router.get('/:id', async (req, res) => {
	const id = req.params.id;
	const event = await prisma.event.findUnique({ where: { id }, include: { sessions: true } });
	if (!event) return res.status(404).json({ message: 'Not found' });
	res.json(event);
});

router.patch('/:id', async (req, res) => {
	const id = req.params.id;
	const { name, startDate, sessionCount } = req.body as Partial<{ name: string; startDate: string; sessionCount: number }>;
	const updated = await prisma.event.update({ where: { id }, data: { name, startDate: startDate ? new Date(startDate) : undefined, sessionCount } });
	res.json(updated);
});

router.delete('/:id', async (req, res) => {
	const id = req.params.id;
	await prisma.event.delete({ where: { id } });
	res.json({ ok: true });
});

// Stats per event
router.get('/:id/stats', async (req, res) => {
	const id = req.params.id;
	const sessions = await prisma.session.findMany({ where: { eventId: id }, orderBy: { index: 'asc' } });
	const participantsCount = await prisma.participant.count({ where: { eventId: id } });
	const perSession = await Promise.all(
		sessions.map(async (s) => {
			const attended = await prisma.attendance.count({ where: { sessionId: s.id } });
			return { sessionIndex: s.index, date: s.date, attended, total: participantsCount, rate: participantsCount ? attended / participantsCount : 0 };
		})
	);
	const totalAttended = perSession.reduce((acc, s) => acc + s.attended, 0);
	const totalPossible = participantsCount * sessions.length;
	const overallRate = totalPossible ? totalAttended / totalPossible : 0;
	res.json({ participantsCount, sessions: perSession, overallRate });
});

// CSV export of attendance per event
router.get('/:id/export', async (req, res) => {
	const id = req.params.id;
	const participants = await prisma.participant.findMany({ where: { eventId: id }, include: { attendance: { include: { session: true } } } });
	const sessions = await prisma.session.findMany({ where: { eventId: id }, orderBy: { index: 'asc' } });
	const header = ['name', 'email', ...sessions.map((s) => `Session ${s.index}`)];
	const rows = participants.map((p) => {
		const attendanceBySessionId = new Map(p.attendance.map((a) => [a.sessionId, a]));
		const cells = sessions.map((s) => (attendanceBySessionId.has(s.id) ? '1' : '0'));
		return [p.name, p.email, ...cells].join(',');
	});
	const csv = [header.join(','), ...rows].join('\n');
	res.setHeader('Content-Type', 'text/csv');
	res.setHeader('Content-Disposition', 'attachment; filename="attendance.csv"');
	res.send(csv);
});