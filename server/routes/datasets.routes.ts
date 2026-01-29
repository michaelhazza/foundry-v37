import { Router, Response, NextFunction } from 'express';
import * as datasetsService from '../services/datasets.service.js';
import { authenticate } from '../middleware/auth.js';
import { sendSuccess, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await datasetsService.getDatasetsByOrganization({
      organizationId: req.user!.organizationId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
      projectId: req.query.projectId as string | undefined,
      format: req.query.format as string | undefined,
      status: req.query.status as string | undefined,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/:datasetId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await datasetsService.getDatasetById({ datasetId: req.params.datasetId });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.get('/:datasetId/download', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await datasetsService.downloadDataset({ datasetId: req.params.datasetId });
    res.download(result.filePath, result.filename);
  } catch (error) { next(error); }
});

router.delete('/:datasetId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await datasetsService.deleteDataset({ datasetId: req.params.datasetId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.get('/:datasetId/preview', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await datasetsService.previewDataset({
      datasetId: req.params.datasetId,
      limit: parseInt(req.query.limit as string) || 10,
    });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

export default router;
