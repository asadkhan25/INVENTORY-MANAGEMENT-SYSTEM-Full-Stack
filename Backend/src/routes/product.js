import express from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';

import { authMiddleware, adminMiddleware } from '../middlewares/auth.js';

const router = express.Router();

console.log('Welldone "AK" — Product Routes Loaded!\n');

// Public routes
router.get('/', authMiddleware, getProducts);
router.get('/:id', authMiddleware, getProductById);

// Admin routes (NO multer now)
router.post('/', authMiddleware, adminMiddleware, createProduct);
router.put('/:id', authMiddleware, adminMiddleware, updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, deleteProduct);

export default router;
