import { Request, Response } from 'express';

/**
 * HealthController - Handles health check endpoints.
 * Uses instance methods for consistency with other controllers.
 */
export class HealthController {
  check(_req: Request, res: Response): void {
    res.json({ status: 'OK', message: 'OnyzeVerse API is running' });
  }
}
