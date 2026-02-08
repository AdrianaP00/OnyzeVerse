import { Router } from 'express';
import { MapController } from '../controllers/map.controller';
import { IOnyzeVerseClient } from '../models/types';
import { validate } from '../middlewares/validation.middleware';
import { getGoalMapSchema } from '../validation/schemas';
import { asyncHandler } from '../utils/async-handler';

export function createMapRoutes(client: IOnyzeVerseClient): Router {
  const router = Router();
  const controller = new MapController(client);

  router.get('/map/:candidateId/goal', validate(getGoalMapSchema), asyncHandler(controller.getGoalMap));

  return router;
}
