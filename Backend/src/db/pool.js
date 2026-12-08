import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const connectionString =
  process.env.DATABASE_URL_POOLED ||
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL;

const shouldUseSsl = (connStr) => {
  if (!connStr) return false;
  if (connStr.includes('localhost') || connStr.includes('127.0.0.1')) {
    return false;
  }
  return { rejectUnauthorized: false };
};

export const pool = connectionString
  ? new pg.Pool({
      connectionString,
      ssl: shouldUseSsl(connectionString),
      max: 10,
      idleTimeoutMillis: 15000,
      connectionTimeoutMillis: 10000,
    })
  : new pg.Pool({
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
      database: process.env.DATABASE || 'inventory',
    });

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});
