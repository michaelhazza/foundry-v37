import crypto from 'crypto';
import { query } from '../db/index.js';
import { ProcessingJob, PaginationMeta } from '../types/index.js';
import { NotFoundError, ValidationError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';

export async function createProcessingJob(params: {
  configurationId: string;
  organizationId: string;
}): Promise<ProcessingJob> {
  const { configurationId, organizationId } = params;

  const configResult = await query(
    'SELECT * FROM configurations WHERE id = $1 AND deleted_at IS NULL',
    [configurationId]
  );
  if (configResult.rows.length === 0) throw new NotFoundError('Configuration');

  const id = crypto.randomUUID();
  const result = await query(
    `INSERT INTO processing_jobs (id, configuration_id, source_id, organization_id, status)
     VALUES ($1, $2, $3, $4, 'pending') RETURNING *`,
    [id, configurationId, configResult.rows[0].source_id, organizationId]
  );

  return mapJob(result.rows[0]);
}

export async function getProcessingJobsByOrganization(params: {
  organizationId: string;
  page: number;
  pageSize: number;
  status?: string;
  configurationId?: string;
  sourceId?: string;
}): Promise<{ data: ProcessingJob[]; pagination: PaginationMeta }> {
  const { organizationId, page, pageSize, status, configurationId, sourceId } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  let where = 'WHERE organization_id = $1';
  const countParams: unknown[] = [organizationId];
  const dataParams: unknown[] = [organizationId];
  let idx = 2;

  if (status) {
    where += ` AND status = $${idx}`;
    countParams.push(status);
    dataParams.push(status);
    idx++;
  }
  if (configurationId) {
    where += ` AND configuration_id = $${idx}`;
    countParams.push(configurationId);
    dataParams.push(configurationId);
    idx++;
  }
  if (sourceId) {
    where += ` AND source_id = $${idx}`;
    countParams.push(sourceId);
    dataParams.push(sourceId);
    idx++;
  }

  const [countResult, dataResult] = await Promise.all([
    query(`SELECT COUNT(*) FROM processing_jobs ${where}`, countParams),
    query(
      `SELECT * FROM processing_jobs ${where} ORDER BY created_at DESC LIMIT $${idx} OFFSET $${idx + 1}`,
      [...dataParams, limit, offset]
    ),
  ]);

  return {
    data: dataResult.rows.map(mapJob),
    pagination: buildPagination(page, pageSize, parseInt(countResult.rows[0].count, 10)),
  };
}

export async function getProcessingJobById(params: { jobId: string }): Promise<ProcessingJob> {
  const result = await query('SELECT * FROM processing_jobs WHERE id = $1', [params.jobId]);
  if (result.rows.length === 0) throw new NotFoundError('Processing job');
  return mapJob(result.rows[0]);
}

export async function cancelProcessingJob(params: { jobId: string }): Promise<void> {
  const result = await query(
    `UPDATE processing_jobs SET status = 'cancelled', updated_at = NOW() WHERE id = $1 AND status IN ('pending', 'processing')`,
    [params.jobId]
  );
  if ((result.rowCount ?? 0) === 0) throw new NotFoundError('Processing job');
}

export async function getProcessingJobLogs(params: {
  jobId: string;
}): Promise<{ logs: Array<{ timestamp: string; level: string; message: string }> }> {
  const job = await getProcessingJobById({ jobId: params.jobId });
  return {
    logs: [
      { timestamp: job.createdAt, level: 'info', message: 'Job created' },
      ...(job.startedAt ? [{ timestamp: job.startedAt, level: 'info', message: 'Processing started' }] : []),
      ...(job.completedAt ? [{ timestamp: job.completedAt, level: 'info', message: `Job ${job.status}` }] : []),
      ...(job.errorMessage ? [{ timestamp: job.updatedAt, level: 'error', message: job.errorMessage }] : []),
    ],
  };
}

export async function retryProcessingJob(params: {
  jobId: string;
}): Promise<{ newJobId: string; originalJobId: string; status: string }> {
  const job = await getProcessingJobById({ jobId: params.jobId });
  if (job.status !== 'failed') {
    throw new ValidationError('Can only retry failed jobs');
  }

  const newJob = await createProcessingJob({
    configurationId: job.configurationId,
    organizationId: job.organizationId,
  });

  return {
    newJobId: newJob.id,
    originalJobId: params.jobId,
    status: 'pending',
  };
}

function mapJob(row: any): ProcessingJob {
  return {
    id: row.id,
    configurationId: row.configuration_id,
    sourceId: row.source_id,
    organizationId: row.organization_id,
    status: row.status,
    progress: row.progress,
    totalRecords: row.total_records,
    processedRecords: row.processed_records,
    errorMessage: row.error_message,
    startedAt: row.started_at,
    completedAt: row.completed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
