import { Router } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth, requireSuperAdmin } from '../lib/auth';
import bcrypt from 'bcryptjs';

export const router = Router();

router.use(requireAuth, requireSuperAdmin);

router.get('/', async (_req, res) => {
	const admins = await prisma.admin.findMany({ select: { id: true, email: true, role: true, createdAt: true } });
	res.json(admins);
});

router.post('/', async (req, res) => {
	const { email, password, role } = req.body as { email: string; password: string; role?: 'ADMIN' | 'SUPERADMIN' };
	if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
	const hash = await bcrypt.hash(password, 10);
	const admin = await prisma.admin.create({ data: { email, password: hash, role: role ?? 'ADMIN' } });
	res.status(201).json({ id: admin.id, email: admin.email, role: admin.role });
});

router.patch('/:id', async (req, res) => {
	const id = req.params.id;
	const { email, password, role } = req.body as { email?: string; password?: string; role?: 'ADMIN' | 'SUPERADMIN' };
	const data: any = {};
	if (email) data.email = email;
	if (typeof role !== 'undefined') data.role = role;
	if (password) data.password = await bcrypt.hash(password, 10);
	const updated = await prisma.admin.update({ where: { id }, data });
	res.json({ id: updated.id, email: updated.email, role: updated.role });
});

router.delete('/:id', async (req, res) => {
	const id = req.params.id;
	await prisma.admin.delete({ where: { id } });
	res.json({ ok: true });
});