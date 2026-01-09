import express from 'express';
import type { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config';
import { router } from './routes';
import vendorsRouter from './routes/vendors';
import authRoutes from "./routes/auth";


const app = express();
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use("/auth", authRoutes);

// app.use(rateLimit({ windowMs: 60_000, max: 200 }));


app.get('/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});
app.use('/api/v1', router);
app.use('/api/v1/vendors', vendorsRouter);

app.listen(env.port, () => {
  console.log(`API listening on http://localhost:${env.port}`);
});
