import { query, transaction } from './index.js';
import { PaginationMeta } from '../types/index.js';

export function buildPagination(page: number, pageSize: number, total: number): PaginationMeta {
  return {
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

export function paginationParams(page: number, pageSize: number): { limit: number; offset: number } {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(Math.max(1, pageSize), 100);
  return {
    limit: safePageSize,
    offset: (safePage - 1) * safePageSize,
  };
}

export async function findById<T>(
  table: string,
  id: string,
  organizationId?: string
): Promise<T | null> {
  let sql = `SELECT * FROM ${table} WHERE id = $1 AND deleted_at IS NULL`;
  const params: unknown[] = [id];

  if (organizationId) {
    sql += ` AND organization_id = $2`;
    params.push(organizationId);
  }

  const result = await query(sql, params);
  return result.rows[0] || null;
}

export async function softDelete(
  table: string,
  id: string,
  organizationId?: string
): Promise<boolean> {
  let sql = `UPDATE ${table} SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`;
  const params: unknown[] = [id];

  if (organizationId) {
    sql += ` AND organization_id = $2`;
    params.push(organizationId);
  }

  const result = await query(sql, params);
  return (result.rowCount ?? 0) > 0;
}

export { query, transaction };
