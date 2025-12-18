import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { pool } from '../db/pool.js';
import { createLogger } from 'winston';

dotenv.config();

const ACCESS_TOKEN_EXPIRY = '1h';
const REFRESH_TOKEN_EXPIRY = '7d';

/**
 * Generate both access and refresh tokens
 * @param {Object} user - User object with id and role
 * @returns {Object} Object containing accessToken and refreshToken
 */
export const generateTokens = (user) => {
  const accessToken = jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_EXPIRY }
  );

  const refreshToken = jwt.sign(
    { id: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: REFRESH_TOKEN_EXPIRY }
  );

  return { accessToken, refreshToken };
};

/**
 * Calculate expiry timestamps
 * @returns {Object} Object with access and refresh token expiry times
 */
export const getTokenExpiries = () => {
  const now = new Date();
  const accessExpiresAt = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour
  const refreshExpiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

  return { accessExpiresAt, refreshExpiresAt };
};

/**
 * Save tokens to database
 * @param {number} userId - User ID
 * @param {string} accessToken - Access token
 * @param {string} refreshToken - Refresh token
 * @param {Date} accessExpiresAt - Access token expiry time
 * @param {Date} refreshExpiresAt - Refresh token expiry time
 * @returns {Promise<Object>} Saved token record
 */
export const saveTokensToDB = async (
  userId,
  accessToken,
  refreshToken,
  accessExpiresAt,
  refreshExpiresAt
) => {
  try {
    const { rows } = await pool.query(
      `INSERT INTO tokens (user_id, access_token, refresh_token, created_at, access_expires_at, refresh_expires_at, is_revoked)
       VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4, $5, false)
       RETURNING id, user_id, created_at, access_expires_at, refresh_expires_at`,
      [userId, accessToken, refreshToken, accessExpiresAt, refreshExpiresAt]
    );

    return rows[0];
  } catch (err) {
    console.error('Error saving tokens to database:', err);
    throw err;
  }
};

/**
 * Verify access token
 * @param {string} token - Access token to verify
 * @returns {Object} Decoded token payload
 */
export const verifyAccessToken = (token) => {
  const startTime =  Date.now()
  console.log("Function VerifyAccessToken start Time",startTime)    
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new Error(`Invalid access token: ${err.message}`);
  }
  const endTime =  Date.now()
  console.log("Function VerifyAccessToken End Time",endTime)
  console.log("Function VerifyAccessToken Total Time Taken",endTime - startTime)  
};

/**
 * Verify refresh token
 * @param {string} token - Refresh token to verify
 * @returns {Object} Decoded token payload
 */
export const verifyRefreshToken = (token) => {
  const startTime =  Date.now()
  console.log("Function VerifyRefreshToken start Time",startTime) 
  try {
    return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch (err) {
    throw new Error(`Invalid refresh token: ${err.message}`);
  }
  const endTime =  Date.now() 
  console.log("Function VerifyRefreshToken End Time",endTime)   
  console.log("Function VerifyRefreshToken Total Time Taken",endTime - startTime)   
};

/**
 * Get token from database by refresh token
 * @param {string} refreshToken - Refresh token
 * @returns {Promise<Object>} Token record or null
 */
export const getTokenByRefreshToken = async (refreshToken) => {
  const startTime =  Date.now() 
  console.log("Function GetTokenByRefreshToken start Time",startTime)   

  try {
    const { rows } = await pool.query(
      `SELECT * FROM tokens 
       WHERE refresh_token = $1 
       AND is_revoked = false 
       AND refresh_expires_at > CURRENT_TIMESTAMP`,
      [refreshToken]
    );

    return rows[0] || null;
  } catch (err) {
    console.error('Error retrieving token from database:', err);
    throw err;
  }
  const endTime =  Date.now()
  console.log("Function GetTokenByRefreshToken End Time",endTime)  
  console.log("Function GetTokenByRefreshToken Total Time Taken",endTime - startTime) 
};

/**
 * Get token info for a user
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Latest token information
 */
export const getTokenInfo = async (userId) => {
  const startTime =  Date.now() 
  console.log("File location", __filename,__dirname); 
  console.log("Function GetTokenInfo start Time",startTime) 
  try {
    const { rows } = await pool.query(
      `SELECT id, user_id, created_at, access_expires_at, refresh_expires_at, is_revoked
       FROM tokens
       WHERE user_id = $1 AND is_revoked = false
       ORDER BY created_at DESC
       LIMIT 1`,
      [userId]
    );

    return rows[0] || null;
  } catch (err) {
    console.error('Error retrieving token info:', err);
    throw err;
  }
  const endTime =  Date.now() 
  console.log("Function GetTokenInfo End Time",endTime)    
  console.log("Function GetTokenInfo Total Time Taken",endTime - startTime)   
};

/**
 * Revoke token
 * @param {string} refreshToken - Refresh token to revoke
 * @returns {Promise<void>}
 */
export const revokeToken = async (refreshToken) => {
  const startTime =  Date.now()
  console.log("Function RevokeToken start Time",startTime)    
  try {
    await pool.query(
      `UPDATE tokens 
       SET is_revoked = true, revoked_at = CURRENT_TIMESTAMP
       WHERE refresh_token = $1`,
      [refreshToken]
    );
  } catch (err) {
    console.error('Error revoking token:', err);
    throw err;
  }
  const endTime =  Date.now() 
  console.log("Function RevokeToken End Time",endTime)     
  console.log("Function RevokeToken Total Time Taken",endTime - startTime)  
};

/**
 * Check if token is valid and not expired
 * @param {string} token - Token to validate
 * @returns {boolean} True if token is valid
 */
export const isTokenValid = (token) => {
  const startTime =  Date.now()
  console.log("Function IsTokenValid start Time",startTime)   
  try {
    jwt.verify(token, process.env.JWT_SECRET);
    return true;
  } catch {
    return false;
  }
  const endTime =  Date.now()  
  console.log("Function IsTokenValid End Time",endTime)     
  console.log("Function IsTokenValid Total Time Taken",endTime - startTime)   
};
