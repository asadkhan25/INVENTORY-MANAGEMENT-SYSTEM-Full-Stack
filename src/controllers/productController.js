// import pool from '../db/pool.js';x
import { pool } from '../db/pool.js';


// GET all products
export const getProducts = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  const result = await pool.query('SELECT * FROM products ORDER BY id LIMIT $1 OFFSET $2', [limit, offset]);
  res.json(result.rows);
};

// GET single product
export const getProductById = async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('SELECT * FROM products WHERE id=$1', [id]);
  if (!result.rows.length) return res.status(404).json({ error: 'Product not found' });
  res.json(result.rows[0]);
};

// CREATE product
export const createProduct = async (req, res) => {
  const { name, description, price, stock } = req.body;
  const result = await pool.query(
    'INSERT INTO products(name, description, price, stock) VALUES($1,$2,$3,$4) RETURNING *',
    [name, description, price, stock]
  );
  res.status(201).json(result.rows[0]);
};

// UPDATE product
export const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock } = req.body;
  const result = await pool.query(
    'UPDATE products SET name=$1, description=$2, price=$3, stock=$4, updated_at=NOW() WHERE id=$5 RETURNING *',
    [name, description, price, stock, id]
  );
  if (!result.rows.length) return res.status(404).json({ error: 'Product not found' });
  res.json(result.rows[0]);
};

// DELETE product
export const deleteProduct = async (req, res) => {
  const { id } = req.params;
  const result = await pool.query('DELETE FROM products WHERE id=$1 RETURNING *', [id]);
  if (!result.rows.length) return res.status(404).json({ error: 'Product not found' });
  res.json({ message: 'Product deleted' });
};
