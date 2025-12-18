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
  const startTime = Date.now();
  console.log("Function Register User start Time", startTime);  

  try {
    const { name, email, password, role } = req.body;
    const { rows: exist } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    if (exist.length) return res.status(400).json({ error: 'Email already exists' });

    const hashed = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users(name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id,name,email,role',
      [name, email, hashed, role || 'user']
    );
    const endTime = Date.now();
    console.log("Function Register User End Time", endTime);
    console.log("Function Register User Total Time Taken", endTime - startTime);
    res.status(201).json(rows[0]);
  } 
  catch (err) {
    next(err);
  }

};


/**
 * Login endpoint - generates access and refresh tokens
 */
export const login = async (req, res, next) => {
    const startTime = Date.now();
    console.log("Function Login User start Time", startTime);
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    // Verify password
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });

    // Generate tokens
    const { accessToken, refreshToken } = generateTokens({
      id: user.id,
      role: user.role
    });

    // Get token expiries
    const { accessExpiresAt, refreshExpiresAt } = getTokenExpiries();

    // Save tokens to database
    await saveTokensToDB(user.id, accessToken, refreshToken, accessExpiresAt, refreshExpiresAt);

    const endTime = Date.now();
    console.log("Function Login User End Time", endTime);
    console.log("Function Login User Total Time Taken", endTime - startTime);
    // Return tokens and user info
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
  } 
  catch (err) {
    console.error('LOGIN ERROR:', err.message);
    res.status(500).json({ error: 'Login failed: ' + err.message });
  }
};

/**
 * Refresh access token endpoint
 * Validates refresh token and generates new access token
 */
export const refreshAccessToken = async (req, res, next) => {
  const startTime =  Date.now()
  console.log("Function RefreshAccessToken start Time",startTime)
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    // Verify refresh token validity
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired refresh token' });
    }

    // Check if token exists in database and is not revoked
    const tokenRecord = await getTokenByRefreshToken(refreshToken);
    if (!tokenRecord) {
      return res.status(401).json({ error: 'Refresh token not found or has been revoked' });
    }

    // Get user information
    const { rows: userRows } = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [decoded.id]
    );

    if (!userRows.length) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userRows[0];

    // Generate new access token
    const { accessToken: newAccessToken } = generateTokens({
      id: user.id,
      role: user.role
    });

    const { accessExpiresAt } = getTokenExpiries();

    // Update the access token in database
    await pool.query(
      `UPDATE tokens 
       SET access_token = $1, access_expires_at = $2
       WHERE refresh_token = $3`,
      [newAccessToken, accessExpiresAt, refreshToken]
    );
    const endTime =  Date.now()
    console.log("Function RefreshAccessToken End Time",endTime)
    console.log("Function RefreshAccessToken Total Time Taken",endTime - startTime)    
    // Return new access token  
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
  const endTime =  Date.now()

};

/**
 * Get token information endpoint
 * Returns token creation and expiry times from database
 */
export const getTokenDetails = async (req, res, next) => {
  const startTime =  Date.now()
  console.log("Function GetTokenDetails start Time",startTime)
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
  const endTime =  Date.now()
  console.log("Function GetTokenDetails End Time",endTime)
  console.log("Function GetTokenDetails Total Time Taken",endTime - startTime)  
};

/**
 * Logout endpoint
 * Revokes the refresh token
 */
export const logout = async (req, res, next) => {
  const startTime =  Date.now()
  console.log("Function Logout User start Time",startTime)  
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    // Revoke the token
    await revokeToken(refreshToken);
    const endTime =  Date.now()
    console.log("Function Logout User End Time",endTime)
    console.log("Function Logout User Total Time Taken",endTime - startTime)
    res.json({ message: 'Logout successful' });
  } catch (err) {
    next(err);
  }

};

export const me = (req, res) => {
  res.json({ user: req.user });
};

/**
 * Admin function to delete user
 */
export const deleteUser = async (req, res) => {
  const startTime =  Date.now()
  console.log("Function Delete User start Time",startTime)  
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    // Also revoke all tokens for this user
    await pool.query(
      "UPDATE tokens SET is_revoked = true, revoked_at = CURRENT_TIMESTAMP WHERE user_id = $1",
      [id]
    );

    res.json({ message: "User deleted successfully", deletedUser: result.rows[0] });

  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
  const endTime =  Date.now()
  console.log("Function Delete User End Time",endTime)
  console.log("Function Delete User Total Time Taken",endTime - startTime)  
};
