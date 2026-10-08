import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin.js';

const { CLIENT_URL = 'http://localhost:5173' } = process.env;

// One shared connection, reused across requests (and warm Vercel invocations)
let conn;
export const connectDb = () =>
  (conn ??= mongoose.connect(process.env.MONGODB_URI).catch((err) => {
    conn = null;
    throw err;
  }));

const app = express();
app.set('trust proxy', 1); // correct client IPs behind Vercel/Render proxies (rate limiting)

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: CLIENT_URL.split(',').map((s) => s.trim()) }));
app.use(express.json({ limit: '200kb' }));
app.use('/api', (_req, _res, next) => connectDb().then(() => next(), next));

app.get('/api/health', (_req, res) =>
  res.json({ ok: true, db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
);
app.use('/api', publicRoutes);
app.use('/api', adminRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));

// In production, serve the built React app from the same server (single deploy)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.join(__dirname, '../client/dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist, { maxAge: '1y', index: false }));
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on our side' });
});

export default app;
