import { Router } from 'express';
import { BuildController } from '../controllers/build.controller';
import { IOnyzeVerseClient } from '../models/types';
import { validate } from '../middlewares/validation.middleware';
import { buildSchema } from '../validation/schemas';
import { asyncHandler } from '../utils/async-handler';

export function createBuildRoutes(client: IOnyzeVerseClient): Router {
  const router = Router();
  const controller = new BuildController(client);

  router.post('/build', validate(buildSchema), asyncHandler(controller.build));

  return router;
}
