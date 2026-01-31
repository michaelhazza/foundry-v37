import { Router, Request, Response, NextFunction } from 'express';
import * as healthService from '../services/health.service.js';
import { sendSuccess } from '../lib/response.js';

const router = Router();

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const status = await healthService.getHealthStatus();
    sendSuccess(res, status);
  } catch (error) { next(error); }
});

export default router;
