import pg from 'pg';
import dotenv from 'dotenv';
dotenv.config();

const { DB_USER, DB_PASS, DB_HOST, DB_PORT, DATABASE } = process.env;

export const pool = new pg.Pool({
  user: DB_USER,
  password: DB_PASS,
  host: DB_HOST,
  port: DB_PORT,
  database: DATABASE
});

pool.connect()
  .then(() => console.log("\nCongrulations \"AK\" Database Connected Successfully!"))
  .catch(err => console.error("Try Again \"AK\" Database Connection Failed:", err));