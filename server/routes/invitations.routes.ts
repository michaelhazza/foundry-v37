import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as invitationsService from '../services/invitations.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const createInvitationSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'member']),
});

const acceptInvitationSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
  name: z.string().min(1).max(255),
});

router.post('/', authenticate, validateBody(createInvitationSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const invitation = await invitationsService.createInvitation({
      ...req.body,
      organizationId: req.user!.organizationId,
      invitedBy: req.user!.userId,
    });
    sendCreated(res, invitation);
  } catch (error) { next(error); }
});

router.get('/', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await invitationsService.getInvitationsByOrganization({
      organizationId: req.user!.organizationId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/:invitationId', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await invitationsService.getInvitationByToken({
      invitationId: req.params.invitationId,
      token: req.query.token as string,
    });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.post('/:invitationId/accept', validateBody(acceptInvitationSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await invitationsService.acceptInvitation({
      invitationId: req.params.invitationId,
      ...req.body,
    });
    sendCreated(res, result);
  } catch (error) { next(error); }
});

router.delete('/:invitationId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await invitationsService.cancelInvitation({ invitationId: req.params.invitationId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

export default router;
