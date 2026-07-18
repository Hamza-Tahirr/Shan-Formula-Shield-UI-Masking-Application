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
import { sapRouter } from './sap/routes.js';

dotenv.config({ path: '.env.local' });
dotenv.config(); // .env fallback

const app = express();
const PORT = process.env.PORT || 4000;
const MODE = process.env.SAP_MODE || 'mock';

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('tiny'));

app.get('/', (_req, res) => res.json({ service: 'formula-shield-backend', mode: MODE, time: new Date().toISOString() }));

app.use('/api/sap', sapRouter);

app.use((err, _req, res, _next) => {
  console.error('[Formula Shield Backend]', err);
  res.status(500).json({ ok: false, error: err.message });
});

app.listen(PORT, () => {
  console.log(`[Formula Shield Backend] listening on http://localhost:${PORT}  (mode=${MODE})`);
});
