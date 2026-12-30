import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import routes from './routes.js';
const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false }));
app.use('/api', routes);
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 'P2025') return res.status(404).json({ message: 'Ma’lumot topilmadi.' });
  res.status(500).json({ message: 'Serverda xatolik yuz berdi.' });
});
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API: http://localhost:${port}/api`));
