import express from 'express';
import { authMiddleware } from '../middlewares/auth.js';
import { getUserInvoice, downloadInvoiceJSON } from '../controllers/invoiceController.js';

const router = express.Router();

// Get user's invoice (all orders)
router.get('/my-invoice', authMiddleware, getUserInvoice);

// Download invoice as JSON
router.get('/download', authMiddleware, downloadInvoiceJSON);

export default router;
