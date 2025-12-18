import express from 'express';
import { getAllOrders, placeOrder, getMyOrders, getOrderById, deleteOrder } from '../controllers/orderController.js';
import { authMiddleware, adminMiddleware } from '../middlewares/auth.js';

const router = express.Router();
console.log("\n***************************************");
console.log("WELCOME TO THE INVENTORY MANAGMENT SYSTEM");
console.log("***************************************\n");
console.log("Welldone \"AK\" Order Routes Loaded!\n");

// Get all orders (admin only)
router.get('/', authMiddleware, adminMiddleware, getAllOrders);

// Place order
router.post('/', authMiddleware, placeOrder);

// Get user's orders (must come before /:id to avoid conflict)
router.get('/my', authMiddleware, getMyOrders);

// Get order by ID
router.get('/:id', authMiddleware, getOrderById);

// Delete order (admin only)
router.delete('/:id', authMiddleware, adminMiddleware, deleteOrder);

export default router;
