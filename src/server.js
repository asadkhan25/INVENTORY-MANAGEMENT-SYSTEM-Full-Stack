import app from './app.js';
import dotenv from 'dotenv';
dotenv.config();
import logger from './config/logger.js';

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => logger.info(`Server running on port ${PORT}`));
console.log("\nCONGRULATIONS \"AK\" YOUR PROJECT IS RUN SUCESSFULLY\n")