import crypto from 'crypto';
import { query, transaction } from '../db/index.js';
import { Project, PaginationMeta } from '../types/index.js';
import { NotFoundError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';

export async function createProject(params: {
  name: string;
  description?: string;
  organizationId: string;
  createdBy: string;
}): Promise<Project> {
  const { name, description, organizationId, createdBy } = params;
  const id = crypto.randomUUID();

  const result = await query(
    `INSERT INTO projects (id, name, description, organization_id, created_by)
     VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [id, name, description || null, organizationId, createdBy]
  );

  return mapProject(result.rows[0]);
}

export async function getProjectsByOrganization(params: {
  organizationId: string;
  page: number;
  pageSize: number;
  search?: string;
  includeDeleted?: boolean;
}): Promise<{ data: Project[]; pagination: PaginationMeta }> {
  const { organizationId, page, pageSize, search, includeDeleted } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  let where = 'WHERE organization_id = $1';
  const countParams: unknown[] = [organizationId];
  const dataParams: unknown[] = [organizationId];
  let idx = 2;

  if (!includeDeleted) {
    where += ' AND deleted_at IS NULL';
  }

  if (search) {
    where += ` AND (name ILIKE $${idx} OR description ILIKE $${idx})`;
    countParams.push(`%${search}%`);
    dataParams.push(`%${search}%`);
    idx++;
  }

  const [countResult, dataResult] = await Promise.all([
    query(`SELECT COUNT(*) FROM projects ${where}`, countParams),
    query(
      `SELECT * FROM projects ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      [...dataParams, limit, offset]
    ),
  ]);

  return {
    data: dataResult.rows.map(mapProject),
    pagination: buildPagination(page, pageSize, parseInt(countResult.rows[0].count, 10)),
  };
}

export async function getProjectById(params: {
  projectId: string;
}): Promise<{
  project: Project;
  stats: { sourceCount: number; datasetCount: number; totalRecords: number; lastProcessedAt: string | null };
}> {
  const result = await query(
    'SELECT * FROM projects WHERE id = $1 AND deleted_at IS NULL',
    [params.projectId]
  );
  if (result.rows.length === 0) {
    throw new NotFoundError('Project');
  }

  const [sources, datasets, lastJob] = await Promise.all([
    query('SELECT COUNT(*) FROM sources WHERE project_id = $1 AND deleted_at IS NULL', [params.projectId]),
    query('SELECT COUNT(*) FROM datasets WHERE project_id = $1 AND deleted_at IS NULL', [params.projectId]),
    query(
      `SELECT completed_at FROM processing_jobs WHERE source_id IN (SELECT id FROM sources WHERE project_id = $1)
       AND status = 'completed' ORDER BY completed_at DESC LIMIT 1`,
      [params.projectId]
    ),
  ]);

  return {
    project: mapProject(result.rows[0]),
    stats: {
      sourceCount: parseInt(sources.rows[0].count, 10),
      datasetCount: parseInt(datasets.rows[0].count, 10),
      totalRecords: 0,
      lastProcessedAt: lastJob.rows[0]?.completed_at || null,
    },
  };
}

export async function updateProject(params: {
  projectId: string;
  name?: string;
  description?: string;
}): Promise<Project> {
  const { projectId, name, description } = params;
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (name !== undefined) {
    fields.push(`name = $${idx++}`);
    values.push(name);
  }
  if (description !== undefined) {
    fields.push(`description = $${idx++}`);
    values.push(description);
  }
  if (fields.length === 0) {
    return (await getProjectById({ projectId })).project;
  }

  fields.push('updated_at = NOW()');
  values.push(projectId);

  const result = await query(
    `UPDATE projects SET ${fields.join(', ')} WHERE id = $${idx} AND deleted_at IS NULL RETURNING *`,
    values
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Project');
  }
  return mapProject(result.rows[0]);
}

export async function deleteProject(params: { projectId: string }): Promise<void> {
  const result = await query(
    `UPDATE projects SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`,
    [params.projectId]
  );
  if ((result.rowCount ?? 0) === 0) {
    throw new NotFoundError('Project');
  }
}

export async function restoreProject(params: { projectId: string }): Promise<Project> {
  const result = await query(
    `UPDATE projects SET deleted_at = NULL, updated_at = NOW() WHERE id = $1 AND deleted_at IS NOT NULL RETURNING *`,
    [params.projectId]
  );
  if (result.rows.length === 0) {
    throw new NotFoundError('Project');
  }
  return mapProject(result.rows[0]);
}

function mapProject(row: any): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    organizationId: row.organization_id,
    createdBy: row.created_by,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
