import { Router, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as customSchemasService from '../services/customSchemas.service.js';
import { authenticate } from '../middleware/auth.js';
import { validateBody } from '../lib/validation.js';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../lib/response.js';
import { AuthenticatedRequest } from '../types/index.js';

const router = Router();

const createSchemaSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(2000).optional(),
  schemaDefinition: z.record(z.unknown()),
});

const validateSchemaSchema = z.object({
  sampleData: z.array(z.unknown()),
});

router.post('/projects/:projectId/schemas', authenticate, validateBody(createSchemaSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const schema = await customSchemasService.createCustomSchema({
      ...req.body,
      projectId: req.params.projectId,
      organizationId: req.user!.organizationId,
    });
    sendCreated(res, schema);
  } catch (error) { next(error); }
});

router.get('/projects/:projectId/schemas', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await customSchemasService.getCustomSchemasByProject({
      projectId: req.params.projectId,
      page: parseInt(req.query.page as string) || 1,
      pageSize: parseInt(req.query.pageSize as string) || 20,
    });
    sendPaginated(res, result.data, result.pagination);
  } catch (error) { next(error); }
});

router.get('/schemas/:schemaId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const schema = await customSchemasService.getCustomSchemaById({ schemaId: req.params.schemaId });
    sendSuccess(res, schema);
  } catch (error) { next(error); }
});

router.patch('/schemas/:schemaId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const schema = await customSchemasService.updateCustomSchema({ schemaId: req.params.schemaId });
    sendSuccess(res, schema);
  } catch (error) { next(error); }
});

router.delete('/schemas/:schemaId', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await customSchemasService.deleteCustomSchema({ schemaId: req.params.schemaId });
    sendNoContent(res);
  } catch (error) { next(error); }
});

router.post('/schemas/:schemaId/validate', authenticate, validateBody(validateSchemaSchema), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await customSchemasService.validateDataAgainstSchema({
      schemaId: req.params.schemaId,
      sampleData: req.body.sampleData,
    });
    sendSuccess(res, result);
  } catch (error) { next(error); }
});

export default router;
