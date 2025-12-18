import express from 'express';
import {
  register,
  login,
  refreshAccessToken,
  getTokenDetails,
  logout,
  me,
  deleteUser
} from '../controllers/authController.js';
import { authMiddleware, adminMiddleware } from "../middlewares/auth.js";

const router = express.Router();

// Authentication endpoints
router.post('/register', register);
router.post('/login', login);
router.post('/refresh-token', refreshAccessToken);
router.post('/logout', logout);

// Protected endpoints
router.get('/me', authMiddleware, me);
router.get('/token-info', authMiddleware, getTokenDetails);

// Admin endpoints
router.delete("/delete/:id", authMiddleware, adminMiddleware, deleteUser);

export default router;
