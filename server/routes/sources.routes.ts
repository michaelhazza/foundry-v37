import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as sourcesService from '../services/sources.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { upload } from '../middleware/upload.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const createApiSourceSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(2000).optional(),
  apiConfig: z.record(z.unknown()),
});

const updateSourceSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(2000).optional(),
});

// Nested routes under /projects/:projectId/sources
router.post('/projects/:projectId/sources/upload', authenticate, upload.single('file'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.file) throw new Error('No file uploaded');
    const source = await sourcesService.createFileUploadSource({
      file: req.file,
      name: req.body.name,
      description: req.body.description,
      projectId: req.params.projectId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, source);
  } catch (error) { next(error); }
});

router.post('/projects/:projectId/sources/api', authenticate, validateBody(createApiSourceSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const source = await sourcesService.createApiConnectorSource({
      ...req.body,
      projectId: req.params.projectId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, source);
  } catch (error) { next(error); }
});

router.get('/projects/:projectId/sources', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await sourcesService.getSourcesByProject({
      projectId: req.params.projectId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
      type: req.query.type as string | undefined,
      status: req.query.status as string | undefined,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/sources/:sourceId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await sourcesService.getSourceById({ sourceId: req.params.sourceId });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.patch('/sources/:sourceId', authenticate, validateBody(updateSourceSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const source = await sourcesService.updateSource({ sourceId: req.params.sourceId, ...req.body });
    sendSuccess(res, source);
  } catch (error) { next(error); }
});

router.delete('/sources/:sourceId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await sourcesService.deleteSource({ sourceId: req.params.sourceId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.post('/sources/:sourceId/sync', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await sourcesService.syncApiSource({ sourceId: req.params.sourceId });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.get('/sources/:sourceId/download', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await sourcesService.downloadSourceFile({ sourceId: req.params.sourceId });
    res.download(result.filePath, result.filename);
  } catch (error) { next(error); }
});

export default router;
