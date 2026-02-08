import { createApp } from './app';
import { config } from './config';
import { logger } from './utils/logger';

const app = createApp();

const server = app.listen(config.port, () => {
  logger.info({ port: config.port }, 'OnyzeVerse API started');
  logger.info({
    endpoints: [
      'POST /api/build?candidateId=<id>',
      'POST /api/polyanets',
      'POST /api/soloons',
      'POST /api/comeths',
      'DELETE /api/polyanets|soloons|comeths?candidateId=&row=&column=',
      'GET /api/map/:candidateId/goal',
      'GET /health',
    ],
  }, 'Available endpoints');
});

// Graceful shutdown
function shutdown(signal: string) {
  logger.info({ signal }, 'Received shutdown signal, closing server...');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10_000);
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default app;
