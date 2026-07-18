// =============================================================
// Formula Shield backend proxy
// Hosts SAP-facing adapter routes. In mock mode returns fixtures.
// In live mode (SAP_MODE=live) routes calls through sapClient.js.
// Frontend never talks to SAP directly.
// =============================================================
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import process from 'node:process';
import { sapRouter } from './sap/routes.js';

dotenv.config({ path: '.env.local' });
dotenv.config(); // .env fallback

const app = express();
const PORT = process.env.PORT || 4000;
const BIND_HOST = process.env.FORMULA_SHIELD_HOST || '127.0.0.1';
const MODE = process.env.SAP_MODE || 'mock';
const ALLOWED_ORIGINS = (process.env.FORMULA_SHIELD_CORS_ORIGINS
  || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({ origin: ALLOWED_ORIGINS }));
app.use(express.json({ limit: '5mb' }));
app.use(morgan('tiny'));

app.get('/', (_req, res) => res.json({ service: 'formula-shield-backend', mode: MODE, time: new Date().toISOString() }));

app.use('/api/sap', sapRouter);

app.use((err, _req, res, _next) => {
  void _next; // Express identifies error middleware by its four-argument signature.
  console.error('[Formula Shield Backend]', err);
  res.status(500).json({ ok: false, error: err.message });
});

app.listen(PORT, BIND_HOST, () => {
  console.log(`[Formula Shield Backend] listening on http://${BIND_HOST}:${PORT}  (mode=${MODE})`);
});
