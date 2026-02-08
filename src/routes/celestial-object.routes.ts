import { Router } from 'express';
import { CelestialObjectController } from '../controllers/celestial-object.controller';
import { IOnyzeVerseClient } from '../models/types';
import { validate } from '../middlewares/validation.middleware';
import {
  createPolyanetSchema,
  createSoloonSchema,
  createComethSchema,
  deleteObjectSchema,
} from '../validation/schemas';
import { asyncHandler } from '../utils/async-handler';

export function createCelestialObjectRoutes(client: IOnyzeVerseClient): Router {
  const router = Router();
  const controller = new CelestialObjectController(client);

  // Create endpoints
  router.post('/polyanets', validate(createPolyanetSchema), asyncHandler(controller.createPolyanet));
  router.post('/soloons', validate(createSoloonSchema), asyncHandler(controller.createSoloon));
  router.post('/comeths', validate(createComethSchema), asyncHandler(controller.createCometh));

  // Delete endpoints (RESTful: uses query params)
  router.delete('/polyanets', validate(deleteObjectSchema), asyncHandler(controller.deleteObject('polyanets')));
  router.delete('/soloons', validate(deleteObjectSchema), asyncHandler(controller.deleteObject('soloons')));
  router.delete('/comeths', validate(deleteObjectSchema), asyncHandler(controller.deleteObject('comeths')));

  return router;
}
