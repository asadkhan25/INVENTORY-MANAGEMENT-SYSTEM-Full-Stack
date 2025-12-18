import express from 'express';
import { 
  getAllUsers, 
  getUserById, 
  updateUser, 
  deleteUser 
} from '../controllers/userController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.js';

const router = express.Router();

// Get all users (admin only)
router.get('/', authMiddleware, adminMiddleware, getAllUsers);

// Get user by ID (admin only)
router.get('/:id', authMiddleware, adminMiddleware, getUserById);

// Update user (admin only)
router.put('/:id', authMiddleware, adminMiddleware, updateUser);

// Delete user (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, deleteUser);

export default router;
