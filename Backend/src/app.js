import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import { errorHandler } from './middlewares/errorHandler.js';
import orderRoutes from './routes/order.js';
import productRoutes from './routes/product.js';
import orderStatusRoutes from './routes/orderStatusRoutes.js';
import systemRoutes from './routes/systemRoutes.js';
import invoiceRoutes from './routes/invoice.js';
import demoRoutes from './routes/demo.js';
import { pool } from './db/pool.js';
import { ensureDbReady } from './db/initDb.js';

dotenv.config();

const app = express();

// Trust Vercel / reverse proxy headers for rate limiting & IP detection
app.set('trust proxy', 1);

app.use(cors({
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : true,
  credentials: true,
}));
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(rateLimit({ windowMs: 5 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    await ensureDbReady();
    res.json({
      status: 'ok',
      database: 'connected',
      environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({
      status: 'error',
      database: 'disconnected',
      error: err.message,
    });
  }
});

// Ensure PostgreSQL schema and portfolio demo seed exist before serving API routes
app.use('/api', async (_req, res, next) => {
  try {
    await ensureDbReady();
    next();
  } catch (err) {
    console.error('Database initialization failed:', err.message);
    res.status(500).json({ error: 'Database unavailable: ' + err.message });
  }
});

app.use('/api/demo', demoRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders/status', orderStatusRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/invoices', invoiceRoutes);

app.use(errorHandler);

export default app;
