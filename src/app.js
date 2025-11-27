import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.js';
import { errorHandler } from './middlewares/errorHandler.js';
import orderRoutes from './routes/order.js';
import productRoutes from './routes/product.js';
import orderStatusRoutes from "./routes/orderStatusRoutes.js";
import systemRoutes from "./routes/systemRoutes.js";

const app = express();

app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(rateLimit({ windowMs: 5*60*1000, max: 100 }));
console.log(" \"AK\" Registering Product Routes at /products\n");
app.use('/products', productRoutes);
console.log(" \"AK\" Registering Order Routes at /orders\n");
app.use('/orders', orderRoutes);
app.use('/auth', authRoutes);
app.use("/orders", orderStatusRoutes);
app.use("/system", systemRoutes);
app.use(errorHandler);

export default app;
