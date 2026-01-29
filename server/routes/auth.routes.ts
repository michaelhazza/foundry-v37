import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as authService from '../services/auth.service.js';
import * as usersService from '../services/users.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendCreated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1).max(255),
  organizationName: z.string().min(1).max(255),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});

const logoutSchema = z.object({
  refreshToken: z.string().min(1),
});

const passwordResetRequestSchema = z.object({
  email: z.string().email(),
});

const passwordResetVerifySchema = z.object({
  token: z.string().min(1),
});

const passwordResetSchema = z.object({
  token: z.string().min(1),
  newPassword: z.string().min(8),
});

router.post('/register', validateBody(registerSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.registerUser(req.body);
    sendCreated(res, result);
  } catch (error) { next(error); }
});

router.post('/login', validateBody(loginSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.loginUser(req.body);
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.post('/refresh', validateBody(refreshSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.refreshTokens(req.body);
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.post('/logout', authenticate, validateBody(logoutSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService.logoutUser(req.body);
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.get('/me', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const user = await usersService.getUserById({ userId: req.user!.userId });
    sendSuccess(res, user);
  } catch (error) { next(error); }
});

router.get('/verify', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization!;
    const token = authHeader.substring(7);
    const result = await authService.verifySession({ accessToken: token });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.post('/password-reset/request', validateBody(passwordResetRequestSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService.requestPasswordReset(req.body);
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.post('/password-reset/verify', validateBody(passwordResetVerifySchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await authService.verifyPasswordResetToken(req.body);
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

router.post('/password-reset/reset', validateBody(passwordResetSchema), async (req: Request, res: Response, next: NextFunction) => {
  try {
    await authService.resetPassword(req.body);
    sendNoContent(res);
  } catch (error) { next(error); }
});

export default router;
