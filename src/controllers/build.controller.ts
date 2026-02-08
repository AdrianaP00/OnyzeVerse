import { Request, Response } from 'express';
import { IOnyzeVerseClient } from '../models/types';
import { MapParserService } from '../services/map-parser.service';
import { BuilderService } from '../services/builder.service';
import { AppError } from '../utils/app-error';
import { logger } from '../utils/logger';

/**
 * BuildController - Handles build-related endpoints.
 * Input validation is handled by the validation middleware.
 * Async error handling is handled by asyncHandler at the route level.
 */
export class BuildController {
  private client: IOnyzeVerseClient;

  constructor(client: IOnyzeVerseClient) {
    this.client = client;
  }

  /**
   * POST /api/build?candidateId=<id>
   * Fetch and build OnyzeVerse from goal map.
   */
  build = async (req: Request, res: Response): Promise<void> => {
    const candidateId = req.query.candidateId as string;

    logger.info({ candidateId }, 'Received build request');

    const fetchStart = Date.now();
    const goalMap = await this.fetchAndValidateGoalMap(candidateId);
    const fetchTimeMs = Date.now() - fetchStart;

    const parseStart = Date.now();
    const objects = MapParserService.parseGoalMap(goalMap);
    const parseTimeMs = Date.now() - parseStart;

    logger.info({ objectCount: objects.length }, 'Parsed goal map');

    const builder = new BuilderService(candidateId, this.client);
    const result = await builder.buildUniverse(objects);

    const stepTimings = [
      { step: 'fetchGoalMap', durationMs: fetchTimeMs },
      { step: 'parseGoalMap', durationMs: parseTimeMs },
      ...result.stepTimings,
    ];

    res.json({
      success: result.failed === 0,
      summary: {
        created: result.success,
        failed: result.failed,
        totalTime: `${(result.totalTime / 1000).toFixed(2)}s`,
        successRate: `${
          result.success + result.failed > 0
            ? ((result.success / (result.success + result.failed)) * 100).toFixed(1)
            : '0'
        }%`,
        stepTimings,
      },
      errors: result.errors.length > 0 ? result.errors : undefined,
    });
  };

  /**
   * Fetch the goal map and validate its structure.
   * Throws AppError for expected failures (404, 400).
   */
  private async fetchAndValidateGoalMap(candidateId: string) {
    const goalMap = await this.client.getGoalMap(candidateId);

    if (!goalMap) {
      throw new AppError(404, 'Could not fetch goal map for the specified candidate');
    }

    if (!MapParserService.validateMap(goalMap)) {
      throw new AppError(400, 'Invalid goal map structure');
    }

    const { rows, columns } = MapParserService.getMapDimensions(goalMap);
    logger.info({ rows, columns }, 'Goal map fetched');

    return goalMap;
  }
}
