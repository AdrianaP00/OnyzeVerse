import { Request, Response } from 'express';
import { IOnyzeVerseClient, CelestialObjectType } from '../models/types';

/**
 * CelestialObjectController - Handles CRUD for celestial objects.
 * Input validation is handled by the validation middleware.
 * Async error handling is handled by asyncHandler at the route level.
 */
export class CelestialObjectController {
  private client: IOnyzeVerseClient;

  constructor(client: IOnyzeVerseClient) {
    this.client = client;
  }

  /**
   * POST /api/polyanets
   */
  createPolyanet = async (req: Request, res: Response): Promise<void> => {
    const { candidateId, row, column } = req.body;
    const result = await this.client.createPolyanet({ candidateId, row, column });
    const status = result.success ? 201 : (result.statusCode && result.statusCode >= 500 ? 502 : 400);
    res.status(status).json(result);
  };

  /**
   * POST /api/soloons
   */
  createSoloon = async (req: Request, res: Response): Promise<void> => {
    const { candidateId, row, column, color } = req.body;
    const result = await this.client.createSoloon({ candidateId, row, column, color });
    const status = result.success ? 201 : (result.statusCode && result.statusCode >= 500 ? 502 : 400);
    res.status(status).json(result);
  };

  /**
   * POST /api/comeths
   */
  createCometh = async (req: Request, res: Response): Promise<void> => {
    const { candidateId, row, column, direction } = req.body;
    const result = await this.client.createCometh({ candidateId, row, column, direction });
    const status = result.success ? 201 : (result.statusCode && result.statusCode >= 500 ? 502 : 400);
    res.status(status).json(result);
  };

  /**
   * DELETE /api/polyanets | /api/soloons | /api/comeths
   * Uses query parameters instead of request body (RESTful DELETE).
   */
  deleteObject = (type: CelestialObjectType) => {
    return async (req: Request, res: Response): Promise<void> => {
      const { candidateId, row, column } = req.query as unknown as {
        candidateId: string;
        row: number;
        column: number;
      };
      const result = await this.client.deleteObject({ candidateId, row: Number(row), column: Number(column) }, type);
      const status = result.success ? 200 : (result.statusCode && result.statusCode >= 500 ? 502 : 400);
      res.status(status).json(result);
    };
  };
}
