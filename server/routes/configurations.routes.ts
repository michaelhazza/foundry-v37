import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as configurationsService from '../services/configurations.service.js';
import * as processingJobsService from '../services/processingJobs.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const createConfigSchema = z.object({
  name: z.string().min(1).max(255),
  piiDetection: z.record(z.unknown()),
  schemaNormalization: z.record(z.unknown()),
  qualityFiltering: z.record(z.unknown()),
  outputFormat: z.enum(['jsonl', 'csv', 'qa_pairs']),
});

// Nested under /sources/:sourceId/configurations
router.post('/sources/:sourceId/configurations', authenticate, validateBody(createConfigSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const config = await configurationsService.createConfiguration({
      ...req.body,
      sourceId: req.params.sourceId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, config);
  } catch (error) { next(error); }
});

router.get('/sources/:sourceId/configurations', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await configurationsService.getConfigurationsBySource({
      sourceId: req.params.sourceId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/configurations/:configurationId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await configurationsService.getConfigurationById({ configurationId: req.params.configurationId });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.patch('/configurations/:configurationId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const config = await configurationsService.updateConfiguration({ configurationId: req.params.configurationId });
    sendSuccess(res, config);
  } catch (error) { next(error); }
});

router.delete('/configurations/:configurationId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await configurationsService.deleteConfiguration({ configurationId: req.params.configurationId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.post('/configurations/:configurationId/run', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const job = await processingJobsService.createProcessingJob({
      configurationId: req.params.configurationId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, job);
  } catch (error) { next(error); }
});

export default router;
