import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import router from './routes.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || true }));
app.use(express.json({ limit: '32kb' }));
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'globetrotter-ai' }));
app.use('/api', router);
app.use(notFound);
app.use(errorHandler);
const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`GlobeTrotter AI API listening on port ${port}`));
