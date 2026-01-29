import crypto from 'crypto';
import { query } from '../db/index.js';
import { Configuration, PaginationMeta } from '../types/index.js';
import { NotFoundError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';

export async function createConfiguration(params: {
  name: string;
  sourceId: string;
  organizationId: string;
  piiDetection: Record<string, unknown>;
  schemaNormalization: Record<string, unknown>;
  qualityFiltering: Record<string, unknown>;
  outputFormat: string;
}): Promise<Configuration> {
  const id = crypto.randomUUID();
  const result = await query(
    `INSERT INTO configurations (id, name, source_id, organization_id, pii_detection, schema_normalization, quality_filtering, output_format)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [id, params.name, params.sourceId, params.organizationId,
     JSON.stringify(params.piiDetection), JSON.stringify(params.schemaNormalization),
     JSON.stringify(params.qualityFiltering), params.outputFormat]
  );
  return mapConfiguration(result.rows[0]);
}

export async function getConfigurationsBySource(params: {
  sourceId: string;
  page: number;
  pageSize: number;
}): Promise<{ data: Configuration[]; pagination: PaginationMeta }> {
  const { sourceId, page, pageSize } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  const [countResult, dataResult] = await Promise.all([
    query('SELECT COUNT(*) FROM configurations WHERE source_id = $1 AND deleted_at IS NULL', [sourceId]),
    query(
      'SELECT * FROM configurations WHERE source_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [sourceId, limit, offset]
    ),
  ]);

  return {
    data: dataResult.rows.map(mapConfiguration),
    pagination: buildPagination(page, pageSize, parseInt(countResult.rows[0].count, 10)),
  };
}

export async function getConfigurationById(params: {
  configurationId: string;
}): Promise<{
  configuration: Configuration;
  stats: { totalJobs: number; successfulJobs: number; failedJobs: number };
}> {
  const result = await query('SELECT * FROM configurations WHERE id = $1 AND deleted_at IS NULL', [params.configurationId]);
  if (result.rows.length === 0) throw new NotFoundError('Configuration');

  const jobsResult = await query(
    `SELECT status, COUNT(*) FROM processing_jobs WHERE configuration_id = $1 GROUP BY status`,
    [params.configurationId]
  );

  const stats = { totalJobs: 0, successfulJobs: 0, failedJobs: 0 };
  for (const row of jobsResult.rows) {
    stats.totalJobs += parseInt(row.count, 10);
    if (row.status === 'completed') stats.successfulJobs = parseInt(row.count, 10);
    if (row.status === 'failed') stats.failedJobs = parseInt(row.count, 10);
  }

  return { configuration: mapConfiguration(result.rows[0]), stats };
}

export async function updateConfiguration(params: {
  configurationId: string;
}): Promise<Configuration> {
  const result = await query('SELECT * FROM configurations WHERE id = $1 AND deleted_at IS NULL', [params.configurationId]);
  if (result.rows.length === 0) throw new NotFoundError('Configuration');
  return mapConfiguration(result.rows[0]);
}

export async function deleteConfiguration(params: { configurationId: string }): Promise<void> {
  const result = await query(
    `UPDATE configurations SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`,
    [params.configurationId]
  );
  if ((result.rowCount ?? 0) === 0) throw new NotFoundError('Configuration');
}

function mapConfiguration(row: any): Configuration {
  return {
    id: row.id,
    name: row.name,
    sourceId: row.source_id,
    organizationId: row.organization_id,
    piiDetection: row.pii_detection,
    schemaNormalization: row.schema_normalization,
    qualityFiltering: row.quality_filtering,
    outputFormat: row.output_format,
    customSchemaId: row.custom_schema_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
