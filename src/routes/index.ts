import { Router } from 'express';
import { IOnyzeVerseClient } from '../models/types';
import { createHealthRoutes } from './health.routes';
import { createBuildRoutes } from './build.routes';
import { createCelestialObjectRoutes } from './celestial-object.routes';
import { createMapRoutes } from './map.routes';

export function registerRoutes(client: IOnyzeVerseClient): Router {
  const router = Router();

  // Health check (outside /api prefix)
  router.use(createHealthRoutes());

  // All API routes under /api
  router.use('/api', createBuildRoutes(client));
  router.use('/api', createCelestialObjectRoutes(client));
  router.use('/api', createMapRoutes(client));

  return router;
}
