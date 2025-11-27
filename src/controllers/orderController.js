import { pool } from '../db/pool.js';

// Place order
export const placeOrder = async (req, res) => {
  const { items } = req.body; // items = [{ product_id, quantity }]
  const userId = req.user.id;

  if (!items || items.length === 0) return res.status(400).json({ error: "No items provided" });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    let totalPrice = 0;
    for (const item of items) {
      const product = await client.query('SELECT * FROM products WHERE id=$1 FOR UPDATE', [item.product_id]);
      if (!product.rows[0]) throw new Error(`Product ${item.product_id} not found`);
      if (product.rows[0].stock < item.quantity) throw new Error(`Not enough stock for product ${item.product_id}`);
      totalPrice += product.rows[0].price * item.quantity;

      // Deduct stock
      await client.query('UPDATE products SET stock = stock - $1 WHERE id=$2', [item.quantity, item.product_id]);
    }

    const order = await client.query(
      'INSERT INTO orders (user_id, total_price) VALUES ($1, $2) RETURNING *',
      [userId, totalPrice]
    );

    for (const item of items) {
      const product = await client.query('SELECT price FROM products WHERE id=$1', [item.product_id]);
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1,$2,$3,$4)',
        [order.rows[0].id, item.product_id, item.quantity, product.rows[0].price]
      );
    }

    await client.query('COMMIT');

    res.status(201).json({ order_id: order.rows[0].id, total_price: totalPrice });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};

// Get logged-in user orders
export const getMyOrders = async (req, res) => {
  const userId = req.user.id;
  const orders = await pool.query('SELECT * FROM orders WHERE user_id=$1', [userId]);
  res.json(orders.rows);
};

// Get single order with items
export const getOrderById = async (req, res) => {
  const { id } = req.params;
  const order = await pool.query('SELECT * FROM orders WHERE id=$1', [id]);
  if (!order.rows[0]) return res.status(404).json({ error: "Order not found" });

  const items = await pool.query('SELECT * FROM order_items WHERE order_id=$1', [id]);

  res.json({ ...order.rows[0], items: items.rows });
};
