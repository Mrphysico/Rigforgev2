import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { startOrderCleanupJob } from './jobs/orderCleanup.js';
import authRouter from './routes/auth.js';
import ordersRouter from './routes/orders.js';
import productsRouter from './routes/products.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const port = Number(process.env.PORT) || 5000;
const isProduction = process.env.NODE_ENV === 'production';

const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];
const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
  : defaultOrigins;

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'img-src': ["'self'", 'data:', 'https:'],
      },
    },
  }),
);
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.use(cookieParser());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1;
  res.json({
    status: 'ONLINE',
    database: isConnected ? 'connected' : 'disconnected',
  });
});

app.use('/api/auth', authRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/products', productsRouter);

if (isProduction) {
  const clientDistPath = path.resolve(__dirname, '../../client/dist');

  if (fs.existsSync(clientDistPath)) {
    app.use('/api', (_req, res) => {
      res.status(404).json({ error: 'API route not found' });
    });
    app.use(express.static(clientDistPath));
    app.use((req, res, next) => {
      if (req.method === 'GET') {
        return res.sendFile(path.join(clientDistPath, 'index.html'));
      }
      return next();
    });
  }
}

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server] Request error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

async function startServer(): Promise<void> {
  if (!process.env.JWT_SECRET?.trim()) {
    if (isProduction) {
      console.error('[Auth] Error: JWT_SECRET is required in production. Exiting.');
      process.exit(1);
    }
    console.warn('[Auth] Warning: JWT_SECRET is not set in server/.env. Login/register will fail.');
  }

  await connectDB();
  startOrderCleanupJob();

  app.listen(port, () => {
    console.log(`[Server] RigForge API listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Unexpected startup error:', err);
  process.exit(1);
});
