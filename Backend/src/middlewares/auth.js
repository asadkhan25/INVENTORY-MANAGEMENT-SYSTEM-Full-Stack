import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { verifyAccessToken } from '../services/tokenService.js';

dotenv.config();

export const authMiddleware = (req, res, next) => {
  const startTime =  Date.now()
  console.log("Function AuthMiddleware start Time",startTime) 
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.message.includes('jwt expired')) {
      return res.status(401).json({ error: 'Access token expired', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ error: 'Invalid token' });
  }
  const endTime =  Date.now()   
  console.log("Function AuthMiddleware End Time",endTime)   
  console.log("Function AuthMiddleware Total Time Taken",endTime - startTime) 
};

/**
 * Admin middleware to check if user has admin role
 */
export const adminMiddleware = (req, res, next) => {
  const startTime =  Date.now()
  console.log("Function AdminMiddleware start Time",startTime)    
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied, admin only' });
  }
  next();
  const endTime =  Date.now()   
  console.log("Function AdminMiddleware End Time",endTime)     
  console.log("Function AdminMiddleware Total Time Taken",endTime - startTime)  
};
