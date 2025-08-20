import { Router } from 'express';
import { prisma } from '../lib/prisma';

export const publicEventsRouter = Router();

publicEventsRouter.get('/', async (_req, res) => {
	const events = await prisma.event.findMany({ select: { id: true, name: true, startDate: true, sessionCount: true }, orderBy: { createdAt: 'desc' } });
	res.json(events);
});