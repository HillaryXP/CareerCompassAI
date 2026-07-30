import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import catalogueRoutes from './routes/catalogue.routes.js';
import careersRoutes from './routes/careers.routes.js';
import recommendRoutes from './routes/recommend.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { initializeDb } from './db.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'CareerCompass AI API' }));

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/catalogue', catalogueRoutes);
app.use('/api/careers', careersRoutes);
app.use('/api/recommendations', recommendRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

async function startServer() {
  await initializeDb();
  app.listen(PORT, () => {
    console.log(`CareerCompass AI API running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
