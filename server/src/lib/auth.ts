import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

export type JwtPayload = { id: string; role: 'ADMIN' | 'SUPERADMIN'; email: string };

export function signToken(payload: JwtPayload): string {
	const secret = process.env.JWT_SECRET as string;
	return jwt.sign(payload, secret, { expiresIn: '7d' });
}

export function verifyToken(token: string): JwtPayload {
	const secret = process.env.JWT_SECRET as string;
	return jwt.verify(token, secret) as JwtPayload;
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
	const token = req.cookies?.token as string | undefined;
	if (!token) return res.status(401).json({ message: 'Unauthorized' });
	try {
		const payload = verifyToken(token);
		(req as any).user = payload;
		next();
	} catch {
		return res.status(401).json({ message: 'Unauthorized' });
	}
}

export function requireSuperAdmin(req: Request, res: Response, next: NextFunction) {
	const user = (req as any).user as JwtPayload | undefined;
	if (!user) return res.status(401).json({ message: 'Unauthorized' });
	if (user.role !== 'SUPERADMIN') return res.status(403).json({ message: 'Forbidden' });
	next();
}