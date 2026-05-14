import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import quizzesRouter from './routes/quizzes';

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(
	cors({
		origin: process.env.CLIENT_ORIGIN ?? '*',
	}),
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
	res.json({ status: 'ok' });
});

app.use('/quizzes', quizzesRouter);

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
	console.error(error);
	res.status(500).json({ error: 'Unexpected server error' });
});

app.listen(port, () => {
	console.log(`API listening on http://localhost:${port}`);
});
