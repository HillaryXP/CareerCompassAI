import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { pathToFileURL, fileURLToPath } from 'url';
import path from 'path';

import authRoutes from './routes/auth.routes.js';
import profileRoutes from './routes/profile.routes.js';
import catalogueRoutes from './routes/catalogue.routes.js';
import careersRoutes from './routes/careers.routes.js';
import recommendRoutes from './routes/recommend.routes.js';
import adminRoutes from './routes/admin.routes.js';
import { initializeDb } from './db.js';

export function createApp() {
  const app = express();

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

  // Serve frontend static build if present
  try {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    // frontend is a sibling of backend in the repo root (/app/frontend)
    const frontendDist = path.resolve(__dirname, '..', '..', 'frontend', 'dist');
    // only serve static if the build exists
    const fs = await import('fs');
    if (fs.existsSync(frontendDist)) {
      app.use(express.static(frontendDist));
      app.get('*', (req, res, next) => {
        if (req.path.startsWith('/api')) return next();
        res.sendFile(path.join(frontendDist, 'index.html'));
      });
    } else {
      console.warn('Frontend build not found at', frontendDist);
    }
  } catch (err) {
    console.warn('Frontend static serving not configured:', err && err.message);
  }

  app.use((req, res) => res.status(404).json({ error: 'Route not found.' }));

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong on the server.' });
  });

  return app;
}

export async function startServer() {
  await initializeDb();
  const app = createApp();
  const PORT = Number(process.env.PORT || 5000);
  const HOST = process.env.HOST || '0.0.0.0';

  return new Promise((resolve) => {
    const server = app.listen(PORT, HOST, () => {
      console.log(`CareerCompass AI API running on http://${HOST}:${PORT}`);
      // Also listen on port 5173 to handle cases where the platform routes
      // traffic to that port (some builders set service domain targetPort).
      if (PORT !== 5173) {
        app.listen(5173, HOST, () => {
          console.log(`Also listening on http://${HOST}:5173 for compatibility`);
        });
      }
      resolve(server);
    });
  });
}

const isDirectRun = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

export const app = createApp();
