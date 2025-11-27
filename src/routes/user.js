import express from 'express';
import { deleteUser } from '../controllers/userController.js';
import { authMiddleware } from '../middlewares/auth.js';



const router = express.Router();

// Admin only
router.delete('/:id', authMiddleware, deleteUser);

export default router;
