import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import { query } from '../db/index.js';
import { Source, PaginationMeta } from '../types/index.js';
import { NotFoundError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';

export async function createFileUploadSource(params: {
  file: Express.Multer.File;
  name?: string;
  description?: string;
  projectId: string;
  organizationId: string;
}): Promise<Source> {
  const { file, name, description, projectId, organizationId } = params;
  const id = crypto.randomUUID();

  const result = await query(
    `INSERT INTO sources (id, name, description, type, status, project_id, organization_id, file_path, file_name, file_size, mime_type)
     VALUES ($1, $2, $3, 'file_upload', 'pending', $4, $5, $6, $7, $8, $9) RETURNING *`,
    [id, name || file.originalname, description || null, projectId, organizationId, file.path, file.originalname, file.size, file.mimetype]
  );

  return mapSource(result.rows[0]);
}

export async function createApiConnectorSource(params: {
  name: string;
  description?: string;
  apiConfig: Record<string, unknown>;
  projectId: string;
  organizationId: string;
}): Promise<Source> {
  const { name, description, apiConfig, projectId, organizationId } = params;
  const id = crypto.randomUUID();

  const result = await query(
    `INSERT INTO sources (id, name, description, type, status, project_id, organization_id, api_config)
     VALUES ($1, $2, $3, 'api_connector', 'pending', $4, $5, $6) RETURNING *`,
    [id, name, description || null, projectId, organizationId, JSON.stringify(apiConfig)]
  );

  return mapSource(result.rows[0]);
}

export async function getSourcesByProject(params: {
  projectId: string;
  page: number;
  pageSize: number;
  type?: string;
  status?: string;
}): Promise<{ data: Source[]; pagination: PaginationMeta }> {
  const { projectId, page, pageSize, type, status } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  let where = 'WHERE project_id = $1 AND deleted_at IS NULL';
  const countParams: unknown[] = [projectId];
  const dataParams: unknown[] = [projectId];
  let idx = 2;

  if (type) {
    where += ` AND type = $${idx}`;
    countParams.push(type);
    dataParams.push(type);
    idx++;
  }
  if (status) {
    where += ` AND status = $${idx}`;
    countParams.push(status);
    dataParams.push(status);
    idx++;
  }

  const [countResult, dataResult] = await Promise.all([
    query(`SELECT COUNT(*) FROM sources ${where}`, countParams),
    query(
      `SELECT * FROM sources ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      [...dataParams, limit, offset]
    ),
  ]);

  return {
    data: dataResult.rows.map(mapSource),
    pagination: buildPagination(page, pageSize, parseInt(countResult.rows[0].count, 10)),
  };
}

export async function getSourceById(params: {
  sourceId: string;
}): Promise<{
  source: Source;
  stats: { recordCount: number; configurationCount: number; datasetCount: number };
}> {
  const result = await query('SELECT * FROM sources WHERE id = $1 AND deleted_at IS NULL', [params.sourceId]);
  if (result.rows.length === 0) {
    throw new NotFoundError('Source');
  }

  const [configs, datasets] = await Promise.all([
    query('SELECT COUNT(*) FROM configurations WHERE source_id = $1 AND deleted_at IS NULL', [params.sourceId]),
    query('SELECT COUNT(*) FROM datasets WHERE source_id = $1 AND deleted_at IS NULL', [params.sourceId]),
  ]);

  return {
    source: mapSource(result.rows[0]),
    stats: {
      recordCount: result.rows[0].record_count || 0,
      configurationCount: parseInt(configs.rows[0].count, 10),
      datasetCount: parseInt(datasets.rows[0].count, 10),
    },
  };
}

export async function updateSource(params: {
  sourceId: string;
  name?: string;
  description?: string;
}): Promise<Source> {
  const { sourceId, name, description } = params;
  const fields: string[] = [];
  const values: unknown[] = [];
  let idx = 1;

  if (name !== undefined) { fields.push(`name = $${idx++}`); values.push(name); }
  if (description !== undefined) { fields.push(`description = $${idx++}`); values.push(description); }
  if (fields.length === 0) {
    return (await getSourceById({ sourceId })).source;
  }

  fields.push('updated_at = NOW()');
  values.push(sourceId);

  const result = await query(
    `UPDATE sources SET ${fields.join(', ')} WHERE id = $${idx} AND deleted_at IS NULL RETURNING *`,
    values
  );
  if (result.rows.length === 0) throw new NotFoundError('Source');
  return mapSource(result.rows[0]);
}

export async function deleteSource(params: { sourceId: string }): Promise<void> {
  const result = await query(
    `UPDATE sources SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`,
    [params.sourceId]
  );
  if ((result.rowCount ?? 0) === 0) throw new NotFoundError('Source');
}

export async function syncApiSource(params: {
  sourceId: string;
}): Promise<{ message: string; jobId: string }> {
  const source = await getSourceById({ sourceId: params.sourceId });
  if (source.source.type !== 'api_connector') {
    throw new Error('Source is not an API connector');
  }
  return { message: 'Sync started', jobId: crypto.randomUUID() };
}

export async function downloadSourceFile(params: {
  sourceId: string;
}): Promise<{ filePath: string; filename: string; mimeType: string }> {
  const result = await query('SELECT * FROM sources WHERE id = $1 AND deleted_at IS NULL', [params.sourceId]);
  if (result.rows.length === 0) throw new NotFoundError('Source');

  const source = result.rows[0];
  if (!source.file_path) throw new NotFoundError('Source file');

  return {
    filePath: source.file_path,
    filename: source.file_name || 'download',
    mimeType: source.mime_type || 'application/octet-stream',
  };
}

function mapSource(row: any): Source {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    type: row.type,
    status: row.status,
    projectId: row.project_id,
    organizationId: row.organization_id,
    filePath: row.file_path,
    fileName: row.file_name,
    fileSize: row.file_size ? parseInt(row.file_size, 10) : null,
    mimeType: row.mime_type,
    apiConfig: row.api_config,
    recordCount: row.record_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
