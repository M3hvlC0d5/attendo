import { Router } from 'express';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
import { signToken, requireAuth } from '../lib/auth';

export const router = Router();

router.post('/login', async (req, res) => {
	const { email, password } = req.body as { email: string; password: string };
	if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
	const admin = await prisma.admin.findUnique({ where: { email } });
	if (!admin) return res.status(401).json({ message: 'Invalid credentials' });
	const ok = await bcrypt.compare(password, admin.password);
	if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
	const token = signToken({ id: admin.id, role: admin.role, email: admin.email });
	res.cookie('token', token, {
		httpOnly: true,
		secure: String(process.env.COOKIE_SECURE) === 'true',
		sameSite: 'lax',
		maxAge: 7 * 24 * 60 * 60 * 1000
	});
	return res.json({ id: admin.id, email: admin.email, role: admin.role });
});

router.post('/logout', (_req, res) => {
	res.clearCookie('token');
	res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res) => {
	const user = (req as any).user as { id: string };
	const admin = await prisma.admin.findUnique({ where: { id: user.id }, select: { id: true, email: true, role: true } });
	return res.json(admin);
});