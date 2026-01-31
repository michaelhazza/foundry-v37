import { Response } from 'express';
import { PaginationMeta } from '../types/index.js';

export function sendSuccess<T>(res: Response, data: T, statusCode = 200): void {
  res.status(statusCode).json({
    data,
    meta: { timestamp: new Date().toISOString() },
  });
}

export function sendCreated<T>(res: Response, data: T): void {
  sendSuccess(res, data, 201);
}

export function sendPaginated<T>(
  res: Response,
  data: T[],
  pagination: PaginationMeta
): void {
  res.status(200).json({
    data,
    pagination,
    meta: { timestamp: new Date().toISOString() },
  });
}

export function sendNoContent(res: Response): void {
  res.status(204).end();
}
