import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { OnyzeVerseClient } from './services/onyzeverse-client.service';
import { registerRoutes } from './routes';
import { errorHandler } from './middlewares/error-handler.middleware';

/**
 * Creates and configures the Express application.
 */
export function createApp(): express.Application {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 200,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many requests, please try again later' },
    }),
  );

  // Body parsing
  app.use(express.json());

  // Initialize shared client
  const onyzeVerseClient = new OnyzeVerseClient();

  // Register all routes
  app.use(registerRoutes(onyzeVerseClient));

  // 404 catch-all for unknown routes
  app.use((_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // Error handling middleware (must be last)
  app.use(errorHandler);

  return app;
}
