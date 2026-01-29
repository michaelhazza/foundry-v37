import crypto from 'crypto';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query, transaction } from '../db/index.js';
import { config } from '../config/index.js';
import { User, Organization, JwtPayload } from '../types/index.js';
import { ConflictError, UnauthorizedError, NotFoundError, ValidationError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

const SALT_ROUNDS = 12;

function generateTokens(user: { id: string; email: string; role: string; organizationId: string }) {
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organizationId,
  };

  const accessToken = jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiry as string,
  });

  const refreshToken = crypto.randomBytes(32).toString('hex');

  return { accessToken, refreshToken };
}

export async function registerUser(params: {
  email: string;
  password: string;
  name: string;
  organizationName: string;
}): Promise<{ user: User; organization: Organization; tokens: { accessToken: string; refreshToken: string } }> {
  const { email, password, name, organizationName } = params;

  const existing = await query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
  if (existing.rows.length > 0) {
    throw new ConflictError('Email already registered');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const orgId = crypto.randomUUID();
  const userId = crypto.randomUUID();

  return await transaction(async (client) => {
    const orgResult = await client.query(
      'INSERT INTO organizations (id, name) VALUES ($1, $2) RETURNING *',
      [orgId, organizationName]
    );

    const userResult = await client.query(
      `INSERT INTO users (id, email, name, password_hash, role, organization_id, email_verified)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [userId, email.toLowerCase(), name, passwordHash, 'owner', orgId, false]
    );

    const tokens = generateTokens({
      id: userId,
      email: email.toLowerCase(),
      role: 'owner',
      organizationId: orgId,
    });

    await client.query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at)
       VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
      [userId, tokens.refreshToken]
    );

    const user = userResult.rows[0];
    delete user.password_hash;

    return {
      user: mapUser(user),
      organization: mapOrganization(orgResult.rows[0]),
      tokens,
    };
  });
}

export async function loginUser(params: {
  email: string;
  password: string;
}): Promise<{ user: User; tokens: { accessToken: string; refreshToken: string } }> {
  const { email, password } = params;

  const result = await query(
    'SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL',
    [email.toLowerCase()]
  );

  if (result.rows.length === 0) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const tokens = generateTokens({
    id: user.id,
    email: user.email,
    role: user.role,
    organizationId: user.organization_id,
  });

  await query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [user.id, tokens.refreshToken]
  );

  delete user.password_hash;
  return { user: mapUser(user), tokens };
}

export async function refreshTokens(params: {
  refreshToken: string;
}): Promise<{ accessToken: string; refreshToken: string }> {
  const { refreshToken } = params;

  const result = await query(
    `SELECT rt.*, u.email, u.role, u.organization_id
     FROM refresh_tokens rt
     JOIN users u ON u.id = rt.user_id
     WHERE rt.token = $1 AND rt.revoked_at IS NULL AND rt.expires_at > NOW()`,
    [refreshToken]
  );

  if (result.rows.length === 0) {
    throw new UnauthorizedError('Invalid or expired refresh token');
  }

  const row = result.rows[0];

  // Revoke old token
  await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1', [row.id]);

  const newTokens = generateTokens({
    id: row.user_id,
    email: row.email,
    role: row.role,
    organizationId: row.organization_id,
  });

  await query(
    `INSERT INTO refresh_tokens (user_id, token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '7 days')`,
    [row.user_id, newTokens.refreshToken]
  );

  return newTokens;
}

export async function logoutUser(params: { refreshToken: string }): Promise<void> {
  await query('UPDATE refresh_tokens SET revoked_at = NOW() WHERE token = $1', [params.refreshToken]);
}

export async function verifySession(params: {
  accessToken: string;
}): Promise<{ valid: boolean; user: User | null }> {
  try {
    const decoded = jwt.verify(params.accessToken, config.jwt.secret) as JwtPayload;
    const result = await query(
      'SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL',
      [decoded.userId]
    );
    if (result.rows.length === 0) {
      return { valid: false, user: null };
    }
    const user = result.rows[0];
    delete user.password_hash;
    return { valid: true, user: mapUser(user) };
  } catch {
    return { valid: false, user: null };
  }
}

export async function requestPasswordReset(params: { email: string }): Promise<void> {
  const result = await query(
    'SELECT id FROM users WHERE email = $1 AND deleted_at IS NULL',
    [params.email.toLowerCase()]
  );

  if (result.rows.length === 0) {
    return; // Don't reveal whether email exists
  }

  const token = crypto.randomBytes(32).toString('hex');
  await query(
    `INSERT INTO password_reset_tokens (user_id, token, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '1 hour')`,
    [result.rows[0].id, token]
  );

  logger.info('Password reset requested', { email: params.email });
}

export async function verifyPasswordResetToken(params: {
  token: string;
}): Promise<{ valid: boolean; email: string }> {
  const result = await query(
    `SELECT prt.*, u.email FROM password_reset_tokens prt
     JOIN users u ON u.id = prt.user_id
     WHERE prt.token = $1 AND prt.used_at IS NULL AND prt.expires_at > NOW()`,
    [params.token]
  );

  if (result.rows.length === 0) {
    return { valid: false, email: '' };
  }

  return { valid: true, email: result.rows[0].email };
}

export async function resetPassword(params: {
  token: string;
  newPassword: string;
}): Promise<void> {
  const { token, newPassword } = params;

  const result = await query(
    `SELECT prt.*, u.id as uid FROM password_reset_tokens prt
     JOIN users u ON u.id = prt.user_id
     WHERE prt.token = $1 AND prt.used_at IS NULL AND prt.expires_at > NOW()`,
    [token]
  );

  if (result.rows.length === 0) {
    throw new ValidationError('Invalid or expired reset token');
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

  await transaction(async (client) => {
    await client.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [
      passwordHash,
      result.rows[0].uid,
    ]);
    await client.query('UPDATE password_reset_tokens SET used_at = NOW() WHERE id = $1', [
      result.rows[0].id,
    ]);
  });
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

function mapOrganization(row: any): Organization {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  };
}
