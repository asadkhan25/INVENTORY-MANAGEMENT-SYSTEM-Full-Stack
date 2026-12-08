import express from 'express';
import { getDemoAccounts, demoLogin, resetDemo } from '../controllers/demoController.js';

const router = express.Router();

router.get('/accounts', getDemoAccounts);
router.post('/login', demoLogin);
router.post('/reset', resetDemo);

export default router;
