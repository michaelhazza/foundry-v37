import { query } from '../db/index.js';
import { Dataset, PaginationMeta } from '../types/index.js';
import { NotFoundError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';

export async function getDatasetsByOrganization(params: {
  organizationId: string;
  page: number;
  pageSize: number;
  projectId?: string;
  format?: string;
  status?: string;
}): Promise<{ data: Dataset[]; pagination: PaginationMeta }> {
  const { organizationId, page, pageSize, projectId, format, status } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  let where = 'WHERE organization_id = $1 AND deleted_at IS NULL';
  const countParams: unknown[] = [organizationId];
  const dataParams: unknown[] = [organizationId];
  let idx = 2;

  if (projectId) { where += ` AND project_id = $${idx}`; countParams.push(projectId); dataParams.push(projectId); idx++; }
  if (format) { where += ` AND format = $${idx}`; countParams.push(format); dataParams.push(format); idx++; }
  if (status) { where += ` AND status = $${idx}`; countParams.push(status); dataParams.push(status); idx++; }

  const [countResult, dataResult] = await Promise.all([
    query(`SELECT COUNT(*) FROM datasets ${where}`, countParams),
    query(`SELECT * FROM datasets ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`, [...dataParams, limit, offset]),
  ]);

  return {
    data: dataResult.rows.map(mapDataset),
    pagination: buildPagination(page, pageSize, parseInt(countResult.rows[0].count, 10)),
  };
}

export async function getDatasetById(params: {
  datasetId: string;
}): Promise<{
  dataset: Dataset;
  metadata: { piiFieldsRedacted: number; recordsFiltered: number; sourceRecordCount: number; processingDuration: number };
}> {
  const result = await query('SELECT * FROM datasets WHERE id = $1 AND deleted_at IS NULL', [params.datasetId]);
  if (result.rows.length === 0) throw new NotFoundError('Dataset');

  const dataset = mapDataset(result.rows[0]);
  return {
    dataset,
    metadata: {
      piiFieldsRedacted: (dataset.metadata as any)?.piiFieldsRedacted ?? 0,
      recordsFiltered: (dataset.metadata as any)?.recordsFiltered ?? 0,
      sourceRecordCount: (dataset.metadata as any)?.sourceRecordCount ?? 0,
      processingDuration: (dataset.metadata as any)?.processingDuration ?? 0,
    },
  };
}

export async function downloadDataset(params: {
  datasetId: string;
}): Promise<{ filePath: string; filename: string; mimeType: string }> {
  const result = await query('SELECT * FROM datasets WHERE id = $1 AND deleted_at IS NULL', [params.datasetId]);
  if (result.rows.length === 0) throw new NotFoundError('Dataset');

  const d = result.rows[0];
  const mimeTypes: Record<string, string> = { jsonl: 'application/jsonl', csv: 'text/csv', qa_pairs: 'application/json' };

  return {
    filePath: d.file_path,
    filename: `${d.name}.${d.format}`,
    mimeType: mimeTypes[d.format] || 'application/octet-stream',
  };
}

export async function deleteDataset(params: { datasetId: string }): Promise<void> {
  const result = await query(
    `UPDATE datasets SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`,
    [params.datasetId]
  );
  if ((result.rowCount ?? 0) === 0) throw new NotFoundError('Dataset');
}

export async function previewDataset(params: {
  datasetId: string;
  limit: number;
}): Promise<{ records: unknown[]; totalRecords: number; previewCount: number }> {
  const result = await query('SELECT * FROM datasets WHERE id = $1 AND deleted_at IS NULL', [params.datasetId]);
  if (result.rows.length === 0) throw new NotFoundError('Dataset');

  const dataset = result.rows[0];
  return {
    records: [],
    totalRecords: dataset.record_count || 0,
    previewCount: Math.min(params.limit, dataset.record_count || 0),
  };
}

function mapDataset(row: any): Dataset {
  return {
    id: row.id,
    name: row.name,
    processingJobId: row.processing_job_id,
    sourceId: row.source_id,
    projectId: row.project_id,
    organizationId: row.organization_id,
    format: row.format,
    filePath: row.file_path,
    fileSize: parseInt(row.file_size, 10),
    recordCount: row.record_count,
    status: row.status,
    metadata: row.metadata,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
