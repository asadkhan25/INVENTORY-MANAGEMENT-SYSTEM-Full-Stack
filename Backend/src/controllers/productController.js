import { pool } from '../db/pool.js';

// GET all products
export const getProducts = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(200, Math.max(1, parseInt(req.query.limit, 10) || 100));
    const offset = (page - 1) * limit;

    const result = await pool.query(
      'SELECT * FROM products ORDER BY id DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    const countResult = await pool.query('SELECT COUNT(*) FROM products');
    const total = parseInt(countResult.rows[0].count, 10);

    res.json({
      products: result.rows,
      count: result.rows.length,
      total,
      page,
      limit,
    });
  } catch (error) {
    console.error('GET PRODUCTS ERROR:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET single product
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE id=$1', [id]);

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('GET PRODUCT BY ID ERROR:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// CREATE product
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, stock, image_url } = req.body;

    if (!name || price === undefined || price === '' || stock === undefined || stock === '') {
      return res.status(400).json({ error: 'Missing required fields: name, price, stock' });
    }

    const parsedPrice = Number(price);
    const parsedStock = parseInt(stock, 10);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0 || Number.isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ error: 'Price and stock must be valid non-negative numbers' });
    }

    const result = await pool.query(
      `INSERT INTO products(name, description, price, stock, image_path)
       VALUES($1, $2, $3, $4, $5)
       RETURNING *`,
      [name.trim(), description || '', parsedPrice, parsedStock, image_url || '']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('CREATE PRODUCT ERROR:', error.message);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
};

// UPDATE product
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, price, stock, image_url } = req.body;

    const parsedPrice = Number(price);
    const parsedStock = parseInt(stock, 10);
    if (!name || Number.isNaN(parsedPrice) || parsedPrice < 0 || Number.isNaN(parsedStock) || parsedStock < 0) {
      return res.status(400).json({ error: 'Valid name, price, and stock are required' });
    }

    let updateQuery;
    let params;

    if (image_url && image_url.trim() !== '') {
      updateQuery = `UPDATE products
       SET name=$1, description=$2, price=$3, stock=$4, image_path=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`;
      params = [name.trim(), description || '', parsedPrice, parsedStock, image_url, id];
    } else {
      updateQuery = `UPDATE products
       SET name=$1, description=$2, price=$3, stock=$4, updated_at=NOW()
       WHERE id=$5 RETURNING *`;
      params = [name.trim(), description || '', parsedPrice, parsedStock, id];
    }

    const result = await pool.query(updateQuery, params);

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('UPDATE PRODUCT ERROR:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE product
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM products WHERE id=$1 RETURNING *',
      [id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('DELETE PRODUCT ERROR:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
