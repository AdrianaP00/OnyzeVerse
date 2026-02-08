import { Request, Response } from 'express';
import { IOnyzeVerseClient } from '../models/types';
import { AppError } from '../utils/app-error';

/**
 * MapController - Handles map-related endpoints.
 * Async error handling is handled by asyncHandler at the route level.
 */
export class MapController {
  private client: IOnyzeVerseClient;

  constructor(client: IOnyzeVerseClient) {
    this.client = client;
  }

  /**
   * GET /api/map/:candidateId/goal
   */
  getGoalMap = async (req: Request, res: Response): Promise<void> => {
    const candidateId = req.params.candidateId as string;
    const goalMap = await this.client.getGoalMap(candidateId);

    if (!goalMap) {
      throw new AppError(404, 'Goal map not found for the specified candidate');
    }

    res.json({ goal: goalMap });
  };
}
