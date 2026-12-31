import './config/env.js';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './config/db.js';
import { aiEnabled, aiModel } from './config/gemini.js';
import { optionalAuth } from './middleware/auth.js';
import { errorHandler, notFound } from './middleware/error.js';
import { addEventClient } from './utils/events.js';
import authRoutes from './routes/auth.js';
import sparkRoutes from './routes/sparks.js';
import commentRoutes from './routes/comments.js';
import userRoutes from './routes/users.js';
import aiRoutes from './routes/ai.js';

const app = express();
const PORT = Number(process.env.PORT) || 5050;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(optionalAuth);

// Live community events (SSE) — Web 2.0 real-time pulse
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  addEventClient(res);
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  const ping = setInterval(() => res.write(': ping\n\n'), 25000);
  req.on('close', () => clearInterval(ping));
});

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    app: 'Lumen',
    database: 'MongoDB Atlas / MongoDB',
    ai: { enabled: aiEnabled, model: aiModel, provider: 'Google AI Studio' },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/sparks', sparkRoutes);
app.use('/api', commentRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api', notFound);

// Serve built client in production (`npm run build && npm start`)
const dist = path.join(root, 'client', 'dist');
app.use(express.static(dist));
app.get('/{*splat}', (_req, res) => res.sendFile(path.join(dist, 'index.html')));
app.use(errorHandler);

try {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`[api] Lumen server listening on http://localhost:${PORT}`);
    console.log(`[ai]  Google AI Studio: ${aiEnabled ? `ready (${aiModel})` : 'not configured — add GEMINI_API_KEY for AI features'}`);
  });
} catch (err) {
  console.error('[startup]', err.message);
  process.exit(1);
}
