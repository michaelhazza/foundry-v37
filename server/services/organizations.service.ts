import { query } from '../db/index.js';
import { Organization } from '../types/index.js';
import { NotFoundError } from '../lib/errors.js';

export async function getOrganizationById(params: {
  organizationId: string;
}): Promise<Organization> {
  const result = await query(
    'SELECT * FROM organizations WHERE id = $1 AND deleted_at IS NULL',
    [params.organizationId]
  );
  if (result.rows.length === 0) {
    throw new NotFoundError('Organization');
  }
  return mapOrganization(result.rows[0]);
}

export async function updateOrganization(params: {
  organizationId: string;
  name?: string;
}): Promise<Organization> {
  const { organizationId, name } = params;

  if (!name) {
    return getOrganizationById({ organizationId });
  }

  const result = await query(
    `UPDATE organizations SET name = $1, updated_at = NOW() WHERE id = $2 AND deleted_at IS NULL RETURNING *`,
    [name, organizationId]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Organization');
  }

  return mapOrganization(result.rows[0]);
}

export async function getOrganizationStats(params: {
  organizationId: string;
}): Promise<{
  totalProjects: number;
  totalSources: number;
  totalDatasets: number;
  totalProcessingJobs: number;
  activeMembers: number;
  storageUsed: number;
  lastActivityAt: string;
}> {
  const { organizationId } = params;

  const [projects, sources, datasets, jobs, members, storage] = await Promise.all([
    query('SELECT COUNT(*) FROM projects WHERE organization_id = $1 AND deleted_at IS NULL', [organizationId]),
    query('SELECT COUNT(*) FROM sources WHERE organization_id = $1 AND deleted_at IS NULL', [organizationId]),
    query('SELECT COUNT(*) FROM datasets WHERE organization_id = $1 AND deleted_at IS NULL', [organizationId]),
    query('SELECT COUNT(*) FROM processing_jobs WHERE organization_id = $1', [organizationId]),
    query('SELECT COUNT(*) FROM users WHERE organization_id = $1 AND deleted_at IS NULL', [organizationId]),
    query('SELECT COALESCE(SUM(file_size), 0) as total FROM sources WHERE organization_id = $1 AND deleted_at IS NULL', [organizationId]),
  ]);

  return {
    totalProjects: parseInt(projects.rows[0].count, 10),
    totalSources: parseInt(sources.rows[0].count, 10),
    totalDatasets: parseInt(datasets.rows[0].count, 10),
    totalProcessingJobs: parseInt(jobs.rows[0].count, 10),
    activeMembers: parseInt(members.rows[0].count, 10),
    storageUsed: parseInt(storage.rows[0].total, 10),
    lastActivityAt: new Date().toISOString(),
  };
}

function mapOrganization(row: any): Organization {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
