import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import userRoutes from './routes/user.js';
import { errorHandler } from './middlewares/errorHandler.js';
import orderRoutes from './routes/order.js';
import productRoutes from './routes/product.js';
import orderStatusRoutes from "./routes/orderStatusRoutes.js";
import systemRoutes from "./routes/systemRoutes.js";
import invoiceRoutes from "./routes/invoice.js";

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(rateLimit({ windowMs: 5*60*1000, max: 100 }));
console.log(" \"AK\" Registering Product Routes at /api/products\n");
app.use('/api/products', productRoutes);
console.log(" \"AK\" Registering Order Routes at /api/orders\n");
app.use('/api/orders', orderRoutes);
console.log(" \"AK\" Registering User Routes at /api/users\n");
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use("/api/orders/status", orderStatusRoutes);
app.use("/api/system", systemRoutes);
console.log(" \"AK\" Registering Invoice Routes at /api/invoices\n");
app.use('/api/invoices', invoiceRoutes);
app.use(errorHandler);

export default app;
