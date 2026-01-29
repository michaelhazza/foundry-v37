import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { query, transaction } from '../db/index.js';
import { Invitation } from '../types/index.js';
import { NotFoundError, ConflictError, ValidationError } from '../lib/errors.js';
import { buildPagination, paginationParams } from '../db/query-helpers.js';
import { logger } from '../lib/logger.js';

export async function createInvitation(params: {
  email: string;
  role: string;
  organizationId: string;
  invitedBy: string;
}): Promise<Invitation> {
  const { email, role, organizationId, invitedBy } = params;

  // Check if user already exists in org
  const existing = await query(
    'SELECT id FROM users WHERE email = $1 AND organization_id = $2 AND deleted_at IS NULL',
    [email.toLowerCase(), organizationId]
  );
  if (existing.rows.length > 0) {
    throw new ConflictError('User is already a member of this organization');
  }

  // Check pending invitation
  const pending = await query(
    `SELECT id FROM invitations WHERE email = $1 AND organization_id = $2 AND accepted_at IS NULL AND expires_at > NOW()`,
    [email.toLowerCase(), organizationId]
  );
  if (pending.rows.length > 0) {
    throw new ConflictError('An invitation is already pending for this email');
  }

  const token = crypto.randomBytes(32).toString('hex');

  const result = await query(
    `INSERT INTO invitations (email, role, organization_id, invited_by, token, expires_at)
     VALUES ($1, $2, $3, $4, $5, NOW() + INTERVAL '7 days')
     RETURNING *`,
    [email.toLowerCase(), role, organizationId, invitedBy, token]
  );

  logger.info('Invitation created', { email, organizationId });
  return mapInvitation(result.rows[0]);
}

export async function getInvitationsByOrganization(params: {
  organizationId: string;
  page: number;
  pageSize: number;
}): Promise<{ data: Invitation[]; pagination: any }> {
  const { organizationId, page, pageSize } = params;
  const { limit, offset } = paginationParams(page, pageSize);

  const [countResult, dataResult] = await Promise.all([
    query('SELECT COUNT(*) FROM invitations WHERE organization_id = $1', [organizationId]),
    query(
      'SELECT * FROM invitations WHERE organization_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [organizationId, limit, offset]
    ),
  ]);

  return {
    data: dataResult.rows.map(mapInvitation),
    pagination: buildPagination(page, pageSize, parseInt(countResult.rows[0].count, 10)),
  };
}

export async function getInvitationByToken(params: {
  invitationId: string;
  token: string;
}): Promise<{
  id: string;
  email: string;
  role: string;
  organizationName: string;
  inviterName: string;
  expiresAt: string;
}> {
  const result = await query(
    `SELECT i.*, o.name as org_name, u.name as inviter_name
     FROM invitations i
     JOIN organizations o ON o.id = i.organization_id
     JOIN users u ON u.id = i.invited_by
     WHERE i.id = $1 AND i.token = $2 AND i.accepted_at IS NULL AND i.expires_at > NOW()`,
    [params.invitationId, params.token]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Invitation');
  }

  const row = result.rows[0];
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    organizationName: row.org_name,
    inviterName: row.inviter_name,
    expiresAt: row.expires_at,
  };
}

export async function acceptInvitation(params: {
  invitationId: string;
  token: string;
  password: string;
  name: string;
}): Promise<{ user: any; tokens: { accessToken: string; refreshToken: string } }> {
  const { invitationId, token, password, name } = params;
  const jwt = await import('jsonwebtoken');
  const { config } = await import('../config/index.js');

  const invResult = await query(
    `SELECT * FROM invitations WHERE id = $1 AND token = $2 AND accepted_at IS NULL AND expires_at > NOW()`,
    [invitationId, token]
  );

  if (invResult.rows.length === 0) {
    throw new NotFoundError('Invitation');
  }

  const invitation = invResult.rows[0];
  const passwordHash = await bcrypt.hash(password, 12);
  const userId = crypto.randomUUID();

  return await transaction(async (client) => {
    const userResult = await client.query(
      `INSERT INTO users (id, email, name, password_hash, role, organization_id, email_verified)
       VALUES ($1, $2, $3, $4, $5, $6, true) RETURNING *`,
      [userId, invitation.email, name, passwordHash, invitation.role, invitation.organization_id]
    );

    await client.query('UPDATE invitations SET accepted_at = NOW() WHERE id = $1', [invitationId]);

    const payload = {
      userId,
      email: invitation.email,
      role: invitation.role,
      organizationId: invitation.organization_id,
    };

    const accessToken = jwt.default.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.accessExpiry as string,
    });
    const refreshToken = crypto.randomBytes(32).toString('hex');

    await client.query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      [userId, refreshToken]
    );

    const user = userResult.rows[0];
    delete user.password_hash;
    return { user, tokens: { accessToken, refreshToken } };
  });
}

export async function cancelInvitation(params: { invitationId: string }): Promise<void> {
  const result = await query('DELETE FROM invitations WHERE id = $1', [params.invitationId]);
  if ((result.rowCount ?? 0) === 0) {
    throw new NotFoundError('Invitation');
  }
}

function mapInvitation(row: any): Invitation {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    organizationId: row.organization_id,
    invitedBy: row.invited_by,
    token: row.token,
    expiresAt: row.expires_at,
    acceptedAt: row.accepted_at,
    createdAt: row.created_at,
  };
}
