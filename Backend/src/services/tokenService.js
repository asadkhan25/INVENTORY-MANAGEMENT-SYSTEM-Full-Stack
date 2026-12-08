import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { pool } from '../db/pool.js';

dotenv.config();

const ACCESS_TOKEN_EXPIRY = '1h';
const REFRESH_TOKEN_EXPIRY = '7d';

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is missing');
  }
  return process.env.JWT_SECRET;
};

const getJwtRefreshSecret = () => {
  if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET environment variable is missing');
  }
  return process.env.JWT_REFRESH_SECRET;
};

export const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    getJwtSecret(),
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    getJwtRefreshSecret(),
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );

  return { accessToken, refreshToken };
};

export const getTokenExpiries = () => {
  const now = new Date();
  const accessExpiresAt = new Date(now.getTime() + 60 * 60 * 1000);
  const refreshExpiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  return { accessExpiresAt, refreshExpiresAt };
};

export const saveTokensToDB = async (
  userId,
  accessToken,
  refreshToken,
  accessExpiresAt,
  refreshExpiresAt
) => {
  const { rows } = await pool.query(
    `INSERT INTO tokens (user_id, access_token, refresh_token, created_at, access_expires_at, refresh_expires_at, is_revoked)
     VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4, $5, false)
     RETURNING id, user_id, created_at, access_expires_at, refresh_expires_at`,
    [userId, accessToken, refreshToken, accessExpiresAt, refreshExpiresAt]
  );

  return rows[0];
};

export const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, getJwtSecret());
  } catch (err) {
    throw new Error(`Invalid access token: ${err.message}`);
  }
};

export const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, getJwtRefreshSecret());
  } catch (err) {
    throw new Error(`Invalid refresh token: ${err.message}`);
  }
};

export const getTokenByRefreshToken = async (refreshToken) => {
  const { rows } = await pool.query(
    `SELECT * FROM tokens
     WHERE refresh_token = $1
     AND is_revoked = false
     AND refresh_expires_at > CURRENT_TIMESTAMP`,
    [refreshToken]
  );

  return rows[0] || null;
};

export const getTokenInfo = async (userId) => {
  const { rows } = await pool.query(
    `SELECT id, user_id, created_at, access_expires_at, refresh_expires_at, is_revoked
     FROM tokens
     WHERE user_id = $1 AND is_revoked = false
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
  );

  return rows[0] || null;
};

export const revokeToken = async (refreshToken) => {
  await pool.query(
    `UPDATE tokens
     SET is_revoked = true, revoked_at = CURRENT_TIMESTAMP
     WHERE refresh_token = $1`,
    [refreshToken]
  );
};

export const isTokenValid = (token) => {
  try {
    jwt.verify(token, getJwtSecret());
    return true;
  } catch {
    return false;
  }
};
