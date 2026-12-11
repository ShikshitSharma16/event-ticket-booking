import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes';
import { errorHandler } from './middleware/errorHandler';
import eventRoutes from './routes/eventRoutes';

/** Builds the Express app without starting a server, so tests can use it directly. */
export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);

  app.use(errorHandler);
  return app;
}