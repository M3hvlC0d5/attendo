import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { router as authRouter } from './routes/auth';
import { router as adminRouter } from './routes/admins';
import { router as eventRouter } from './routes/events';
import { router as participantRouter } from './routes/participants';
import { publicEventsRouter } from './routes/events.public';

const app = express();

const port = Number(process.env.PORT || 4000);
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
	res.json({ ok: true });
});

app.use('/api/public/events', publicEventsRouter);
app.use('/api/auth', authRouter);
app.use('/api/admins', adminRouter);
app.use('/api/events', eventRouter);
app.use('/api/participants', participantRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
	console.error(err);
	res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

app.listen(port, () => {
	console.log(`API listening on http://localhost:${port}`);
});