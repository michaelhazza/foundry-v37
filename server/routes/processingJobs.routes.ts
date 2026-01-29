import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as processingJobsService from '../services/processingJobs.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const createJobSchema = z.object({
  configurationId: z.string().uuid(),
});

router.post('/', authenticate, validateBody(createJobSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const job = await processingJobsService.createProcessingJob({
      configurationId: req.body.configurationId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, job);
  } catch (error) { next(error); }
});

router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await processingJobsService.getProcessingJobsByOrganization({
      organizationId: req.user!.organizationId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
      status: req.query.status as string | undefined,
      configurationId: req.query.configurationId as string | undefined,
      sourceId: req.query.sourceId as string | undefined,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/:jobId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const job = await processingJobsService.getProcessingJobById({ jobId: req.params.jobId });
    sendSuccess(res, job);
  } catch (error) { next(error); }
});

router.delete('/:jobId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await processingJobsService.cancelProcessingJob({ jobId: req.params.jobId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.get('/:jobId/logs', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await processingJobsService.getProcessingJobLogs({ jobId: req.params.jobId });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.post('/:jobId/retry', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await processingJobsService.retryProcessingJob({ jobId: req.params.jobId });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

export default router;
