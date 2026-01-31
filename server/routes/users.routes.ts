import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as usersService from '../services/users.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const updateUserSchema = z.object({ name: z.string().min(1).max(255).optional() });
const updateRoleSchema = z.object({ role: z.enum(['owner', 'admin', 'member']) });

router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await usersService.getUsersByOrganization({
      organizationId: req.user!.organizationId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
      role: req.query.role as string | undefined,
      search: req.query.search as string | undefined,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/:userId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.getUserById({ userId: req.params.userId });
    sendSuccess(res, user);
  } catch (error) { next(error); }
});

router.patch('/:userId', authenticate, validateBody(updateUserSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.updateUser({ userId: req.params.userId, ...req.body });
    sendSuccess(res, user);
  } catch (error) { next(error); }
});

router.patch('/:userId/role', authenticate, validateBody(updateRoleSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.updateUserRole({ userId: req.params.userId, ...req.body });
    sendSuccess(res, user);
  } catch (error) { next(error); }
});

router.delete('/:userId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await usersService.deleteUser({ userId: req.params.userId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.get('/:userId/activity', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await usersService.getUserActivity({
      userId: req.params.userId,
      limit: parseInt(req.query.limit as string) || 10,
    });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

export default router;
