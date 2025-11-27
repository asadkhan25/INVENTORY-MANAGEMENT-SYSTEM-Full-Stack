import express from 'express';
import { placeOrder, getMyOrders, getOrderById } from '../controllers/orderController.js';
import { authMiddleware } from '../middlewares/auth.js';

const router = express.Router();
console.log("\n***************************************");
console.log("WELCOME TO THE INVENTORY MANAGMENT SYSTEM");
console.log("***************************************\n");
console.log("Welldone \"AK\" Order Routes Loaded!\n");
router.post('/', authMiddleware, placeOrder);
router.get('/my', authMiddleware, getMyOrders);
router.get('/:id', authMiddleware, getOrderById);

export default router;
