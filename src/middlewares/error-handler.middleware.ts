import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/app-error';
import { logger } from '../utils/logger';

/**
 * Global error handling middleware.
 * Handles AppError (operational) and unexpected errors.
 * Hides internal details in production.
 */
export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    logger.warn({ statusCode: err.statusCode, message: err.message }, 'Operational error');
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  // Unexpected / programming error
  logger.error({ err }, 'Unhandled error');

  const isProduction = process.env.NODE_ENV === 'production';
  res.status(500).json({
    error: 'Internal server error',
    ...(isProduction ? {} : { message: err.message }),
  });
}
