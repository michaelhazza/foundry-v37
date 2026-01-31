import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as organizationsService from '../services/organizations.service.js';
import * as usersService from '../services/users.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendPaginated } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const updateOrgSchema = z.object({
  name: z.string().min(1).max(255).optional(),
});

router.get('/:organizationId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const org = await organizationsService.getOrganizationById({ organizationId: req.params.organizationId });
    sendSuccess(res, org);
  } catch (error) { next(error); }
});

router.patch('/:organizationId', authenticate, validateBody(updateOrgSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const org = await organizationsService.updateOrganization({
      organizationId: req.params.organizationId,
      ...req.body,
    });
    sendSuccess(res, org);
  } catch (error) { next(error); }
});

router.get('/:organizationId/members', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await usersService.getUsersByOrganization({
      organizationId: req.params.organizationId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
      role: req.query.role as string | undefined,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/:organizationId/stats', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const stats = await organizationsService.getOrganizationStats({ organizationId: req.params.organizationId });
    sendSuccess(res, stats);
  } catch (error) { next(error); }
});

export default router;
