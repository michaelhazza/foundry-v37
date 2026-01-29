import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as projectsService from '../services/projects.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(2000).optional(),
});

const updateProjectSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().max(2000).optional(),
});

router.post('/', authenticate, validateBody(createProjectSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const project = await projectsService.createProject({
      ...req.body,
      organizationId: req.user!.organizationId,
      createdBy: req.user!.userId,
    });
    sendCreated(res, project);
  } catch (error) { next(error); }
});

router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await projectsService.getProjectsByOrganization({
      organizationId: req.user!.organizationId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
      search: req.query.search as string | undefined,
      includeDeleted: req.query.includeDeleted === 'true',
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/:projectId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await projectsService.getProjectById({ projectId: req.params.projectId });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.patch('/:projectId', authenticate, validateBody(updateProjectSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const project = await projectsService.updateProject({ projectId: req.params.projectId, ...req.body });
    sendSuccess(res, project);
  } catch (error) { next(error); }
});

router.delete('/:projectId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await projectsService.deleteProject({ projectId: req.params.projectId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.post('/:projectId/restore', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const project = await projectsService.restoreProject({ projectId: req.params.projectId });
    sendSuccess(res, project);
  } catch (error) { next(error); }
});

export default router;
