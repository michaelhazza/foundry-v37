import crypto from 'crypto';
import { query } from '../db/index.js';
import { CustomSchema, PaginationMeta } from '../types/index.js';
import { NotFoundError, ValidationError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';

export async function createCustomSchema(params: {
  name: string;
  description?: string;
  projectId: string;
  organizationId: string;
  schemaDefinition: Record<string, unknown>;
}): Promise<CustomSchema> {
  const id = crypto.randomUUID();
  const result = await query(
    `INSERT INTO custom_schemas (id, name, description, project_id, organization_id, schema_definition)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [id, params.name, params.description || null, params.projectId, params.organizationId, JSON.stringify(params.schemaDefinition)]
  );
  return mapSchema(result.rows[0]);
}

export async function getCustomSchemasByProject(params: {
  projectId: string;
  page: number;
  pageSize: number;
}): Promise<{ data: CustomSchema[]; pagination: PaginationMeta }> {
  const { projectId, page, pageSize } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  const [countResult, dataResult] = await Promise.all([
    query('SELECT COUNT(*) FROM custom_schemas WHERE project_id = $1 AND deleted_at IS NULL', [projectId]),
    query('SELECT * FROM custom_schemas WHERE project_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC LIMIT $2 OFFSET $3', [projectId, limit, offset]),
  ]);

  return {
    data: dataResult.rows.map(mapSchema),
    pagination: buildPagination(page, pageSize, parseInt(countResult.rows[0].count, 10)),
  };
}

export async function getCustomSchemaById(params: { schemaId: string }): Promise<CustomSchema> {
  const result = await query('SELECT * FROM custom_schemas WHERE id = $1 AND deleted_at IS NULL', [params.schemaId]);
  if (result.rows.length === 0) throw new NotFoundError('Custom schema');
  return mapSchema(result.rows[0]);
}

export async function updateCustomSchema(params: { schemaId: string }): Promise<CustomSchema> {
  return getCustomSchemaById({ schemaId: params.schemaId });
}

export async function deleteCustomSchema(params: { schemaId: string }): Promise<void> {
  const result = await query(
    'UPDATE custom_schemas SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL',
    [params.schemaId]
  );
  if ((result.rowCount ?? 0) === 0) throw new NotFoundError('Custom schema');
}

export async function validateDataAgainstSchema(params: {
  schemaId: string;
  sampleData: unknown[];
}): Promise<{ valid: boolean; errors: string[]; validRecords: number; invalidRecords: number }> {
  const schema = await getCustomSchemaById({ schemaId: params.schemaId });
  const errors: string[] = [];
  let validRecords = 0;
  let invalidRecords = 0;

  for (const record of params.sampleData) {
    if (typeof record === 'object' && record !== null) {
      validRecords++;
    } else {
      invalidRecords++;
      errors.push('Record is not a valid object');
    }
  }

  return { valid: errors.length === 0, errors, validRecords, invalidRecords };
}

function mapSchema(row: any): CustomSchema {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    projectId: row.project_id,
    organizationId: row.organization_id,
    schemaDefinition: row.schema_definition,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
