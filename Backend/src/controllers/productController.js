import { pool } from '../db/pool.js';

// GET all products
export const getProducts = async (req, res) => {
  const startTime = Date.now();
  console.log("Function GetProducts start Time", startTime);
  try {
    const { page = 1, limit = 100 } = req.query;
    const offset = (page - 1) * limit;

    const result = await pool.query(
      'SELECT * FROM products ORDER BY id DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    const countResult = await pool.query('SELECT COUNT(*) FROM products');
    const total = parseInt(countResult.rows[0].count);

    const endTime = Date.now();
    console.log("Function GetProducts End Time", endTime);
    console.log("Function GetProducts Total Time Taken", endTime - startTime);

    res.json({ 
      products: result.rows,
      count: result.rows.length,
      total: total,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('GET PRODUCTS ERROR:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET single product
export const getProductById = async (req, res) => {
  const startTime = Date.now();
  console.log("Function GetProductById start Time", startTime);
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM products WHERE id=$1', [id]);

    if (!result.rows.length)
      return res.status(404).json({ error: 'Product not found' });

    const endTime = Date.now();
    console.log("Function GetProductById End Time", endTime);
    console.log("Function GetProductById Total Time Taken", endTime - startTime);

    res.json(result.rows[0]);
  } catch (error) {
    console.error('GET PRODUCT BY ID ERROR:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// CREATE product (Cloudinary URL only)
export const createProduct = async (req, res) => {
  const startTime = Date.now();
  console.log("Function CreateProduct start Time", startTime);
  try {
    const { name, description, price, stock, image_url } = req.body;

    console.log('CREATE PRODUCT REQUEST:', { name, description, price, stock, imageSize: image_url ? image_url.length : 0 });

    if (!name || !price || stock === undefined) {
      return res.status(400).json({ error: 'Missing required fields: name, price, stock' });
    }

    const result = await pool.query(
      `INSERT INTO products(name, description, price, stock, image_path)
       VALUES($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, description, price, stock, image_url || '']
    );

    const endTime = Date.now();
    console.log('PRODUCT CREATED:', result.rows[0].id);
    console.log("Function CreateProduct End Time", endTime);
    console.log("Function CreateProduct Total Time Taken", endTime - startTime);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("CREATE PRODUCT ERROR:", error.message);
    res.status(500).json({ error: "Server error: " + error.message });
  }
};

// UPDATE product (Cloudinary URL only)
export const updateProduct = async (req, res) => {
  const startTime = Date.now();
  console.log("Function UpdateProduct start Time", startTime);
  try {
    const { id } = req.params;
    const { name, description, price, stock, image_url } = req.body;

    console.log('UPDATE PRODUCT:', { id, name, imageProvided: !!image_url });

    // Build update query based on whether image is provided
    let updateQuery;
    let params;

    if (image_url && image_url.trim() !== '') {
      // Update with new image
      updateQuery = `UPDATE products
       SET name=$1, description=$2, price=$3, stock=$4, image_path=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`;
      params = [name, description, price, stock, image_url, id];
    } else {
      // Update without changing image
      updateQuery = `UPDATE products
       SET name=$1, description=$2, price=$3, stock=$4, updated_at=NOW()
       WHERE id=$5 RETURNING *`;
      params = [name, description, price, stock, id];
    }

    const result = await pool.query(updateQuery, params);

    if (!result.rows.length)
      return res.status(404).json({ error: 'Product not found' });

    const endTime = Date.now();
    console.log("Function UpdateProduct End Time", endTime);
    console.log("Function UpdateProduct Total Time Taken", endTime - startTime);

    res.json(result.rows[0]);
  } catch (error) {
    console.error("UPDATE PRODUCT ERROR:", error);
    res.status(500).json({ error: "Server error" });
  }
};

// DELETE
export const deleteProduct = async (req, res) => {
  const startTime = Date.now();
  console.log("Function DeleteProduct start Time", startTime);
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM products WHERE id=$1 RETURNING *",
      [id]
    );

    if (!result.rows.length)
      return res.status(404).json({ error: "Product not found" });

    const endTime = Date.now();
    console.log("Function DeleteProduct End Time", endTime);
    console.log("Function DeleteProduct Total Time Taken", endTime - startTime);

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);
    res.status(500).json({ error: "Server error" });
  }
};
