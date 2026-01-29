import { query } from '../db/index.js';
import { User, PaginationMeta } from '../types/index.js';
import { NotFoundError, ForbiddenError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';

export async function getUserById(params: { userId: string }): Promise<User> {
  const result = await query(
    'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL',
    [params.userId]
  );
  if (result.rows.length === 0) {
    throw new NotFoundError('User');
  }
  const user = result.rows[0];
  delete user.password_hash;
  return mapUser(user);
}

export async function getUsersByOrganization(params: {
  organizationId: string;
  page: number;
  pageSize: number;
  role?: string;
  search?: string;
}): Promise<{ data: User[]; pagination: PaginationMeta }> {
  const { organizationId, page, pageSize, role, search } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  let countSql = 'SELECT COUNT(*) FROM users WHERE organization_id = $1 AND deleted_at IS NULL';
  let dataSql = 'SELECT * FROM users WHERE organization_id = $1 AND deleted_at IS NULL';
  const countParams: unknown[] = [organizationId];
  const dataParams: unknown[] = [organizationId];
  let paramIdx = 2;

  if (role) {
    countSql += ` AND role = $${paramIdx}`;
    dataSql += ` AND role = $${paramIdx}`;
    countParams.push(role);
    dataParams.push(role);
    paramIdx++;
  }

  if (search) {
    countSql += ` AND (name ILIKE $${paramIdx} OR email ILIKE $${paramIdx})`;
    dataSql += ` AND (name ILIKE $${paramIdx} OR email ILIKE $${paramIdx})`;
    countParams.push(`%${search}%`);
    dataParams.push(`%${search}%`);
    paramIdx++;
  }

  dataSql += ` ORDER BY created_at DESC LIMIT $${paramIdx} OFFSET $${paramIdx + 1}`;
  dataParams.push(limit, offset);

  const [countResult, dataResult] = await Promise.all([
    query(countSql, countParams),
    query(dataSql, dataParams),
  ]);

  const total = parseInt(countResult.rows[0].count, 10);

  return {
    data: dataResult.rows.map((r: any) => {
      delete r.password_hash;
      return mapUser(r);
    }),
    pagination: buildPagination(page, pageSize, total),
  };
}

export async function updateUser(params: {
  userId: string;
  name?: string;
}): Promise<User> {
  const { userId, name } = params;
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (name !== undefined) {
    fields.push(`name = $${idx++}`);
    values.push(name);
  }

  if (fields.length === 0) {
    return getUserById({ userId });
  }

  fields.push(`updated_at = NOW()`);
  values.push(userId);

  const result = await query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${idx} AND deleted_at IS NULL RETURNING *`,
    values
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('User');
  }

  delete result.rows[0].password_hash;
  return mapUser(result.rows[0]);
}

export async function updateUserRole(params: {
  userId: string;
  role: string;
}): Promise<User> {
  const result = await query(
    `UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 AND deleted_at IS NULL RETURNING *`,
    [params.role, params.userId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('User');
  }

  delete result.rows[0].password_hash;
  return mapUser(result.rows[0]);
}

export async function deleteUser(params: { userId: string }): Promise<void> {
  const result = await query(
    `UPDATE users SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`,
    [params.userId]
  );
  if ((result.rowCount ?? 0) === 0) {
    throw new NotFoundError('User');
  }
}

export async function getUserActivity(params: {
  userId: string;
  limit: number;
}): Promise<{
  recentProjects: any[];
  recentJobs: any[];
  totalProjects: number;
  totalDatasets: number;
}> {
  const safeLimit = Math.min(Math.max(1, params.limit), 50);

  const [projectsResult, jobsResult, totalProjectsResult, totalDatasetsResult] = await Promise.all([
    query(
      `SELECT p.* FROM projects p WHERE p.created_by = $1 AND p.deleted_at IS NULL ORDER BY p.created_at DESC LIMIT $2`,
      [params.userId, safeLimit]
    ),
    query(
      `SELECT pj.* FROM processing_jobs pj
       JOIN configurations c ON c.id = pj.configuration_id
       JOIN sources s ON s.id = pj.source_id
       JOIN projects p ON p.id = s.project_id
       WHERE p.created_by = $1 ORDER BY pj.created_at DESC LIMIT $2`,
      [params.userId, safeLimit]
    ),
    query('SELECT COUNT(*) FROM projects WHERE created_by = $1 AND deleted_at IS NULL', [params.userId]),
    query(
      `SELECT COUNT(*) FROM datasets d
       JOIN projects p ON p.id = d.project_id
       WHERE p.created_by = $1 AND d.deleted_at IS NULL`,
      [params.userId]
    ),
  ]);

  return {
    recentProjects: projectsResult.rows,
    recentJobs: jobsResult.rows,
    totalProjects: parseInt(totalProjectsResult.rows[0].count, 10),
    totalDatasets: parseInt(totalDatasetsResult.rows[0].count, 10),
  };
}

function mapUser(row: any): User {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    organizationId: row.organization_id,
    emailVerified: row.email_verified,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
