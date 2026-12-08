import { pool } from '../db/pool.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import {
  generateTokens,
  getTokenExpiries,
  saveTokensToDB,
  verifyRefreshToken,
  getTokenByRefreshToken,
  getTokenInfo,
  revokeToken
} from '../services/tokenService.js';

dotenv.config();

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const { rows: exist } = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
    if (exist.length) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const assignedRole = role === 'admin' ? 'admin' : 'user';
    const { rows } = await pool.query(
      'INSERT INTO users(name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role',
      [name, email, hashed, assignedRole]
    );

    const user = rows[0];
    const { accessToken, refreshToken } = generateTokens({
      id: user.id,
      role: user.role
    });
    const { accessExpiresAt, refreshExpiresAt } = getTokenExpiries();
    await saveTokensToDB(user.id, accessToken, refreshToken, accessExpiresAt, refreshExpiresAt);

    res.status(201).json({
      message: 'Registration successful',
      accessToken,
      refreshToken,
      user
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    const { accessToken, refreshToken } = generateTokens({
      id: user.id,
      role: user.role
    });

    const { accessExpiresAt, refreshExpiresAt } = getTokenExpiries();
    await saveTokensToDB(user.id, accessToken, refreshToken, accessExpiresAt, refreshExpiresAt);

    res.json({
      message: 'Login successful',
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      tokenExpiry: {
        accessTokenExpiresIn: '1 hour',
        refreshTokenExpiresIn: '7 days'
      }
    });
  } catch (err) {
    console.error('LOGIN ERROR:', err.message);
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
};

export const refreshAccessToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    const tokenRecord = await getTokenByRefreshToken(refreshToken);
    if (!tokenRecord) {
      return res.status(401).json({ error: 'Refresh token not found or has been revoked' });
    }

    const { rows: userRows } = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [decoded.id]
    );

    if (!userRows.length) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userRows[0];

    const { accessToken: newAccessToken } = generateTokens({
      id: user.id,
      role: user.role
    });

    const { accessExpiresAt } = getTokenExpiries();

    await pool.query(
      `UPDATE tokens
       SET access_token = $1, access_expires_at = $2
       WHERE refresh_token = $3`,
      [newAccessToken, accessExpiresAt, refreshToken]
    );

    res.json({
      message: 'Access token refreshed successfully',
      accessToken: newAccessToken,
      tokenExpiry: {
        expiresIn: '1 hour'
      }
    });
  } catch (err) {
    next(err);
  }
};

export const getTokenDetails = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const tokenInfo = await getTokenInfo(req.user.id);

    if (!tokenInfo) {
      return res.status(404).json({ error: 'No active tokens found' });
    }

    res.json({
      message: 'Token information retrieved successfully',
      tokenInfo: {
        id: tokenInfo.id,
        user_id: tokenInfo.user_id,
        created_at: tokenInfo.created_at,
        access_expires_at: tokenInfo.access_expires_at,
        refresh_expires_at: tokenInfo.refresh_expires_at,
        is_active: !tokenInfo.is_revoked,
        access_token_expires_in: '1 hour',
        refresh_token_expires_in: '7 days'
      }
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body || {};

    if (refreshToken) {
      await revokeToken(refreshToken);
    }

    res.json({ message: 'Logout successful' });
  } catch (err) {
    next(err);
  }
};

export const me = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!rows.length) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: rows[0] });
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id, name, email, role",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    await pool.query(
      "UPDATE tokens SET is_revoked = true, revoked_at = CURRENT_TIMESTAMP WHERE user_id = $1",
      [id]
    );

    res.json({ message: "User deleted successfully", deletedUser: result.rows[0] });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
