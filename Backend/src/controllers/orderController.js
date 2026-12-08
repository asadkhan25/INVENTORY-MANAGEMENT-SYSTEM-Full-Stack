import { pool } from '../db/pool.js';

// Get all orders (admin only)
export const getAllOrders = async (req, res) => {
  const startTime = Date.now();
  console.log("Function GetAllOrders start Time", startTime);
  try {
    const result = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    const endTime = Date.now();
    console.log("Function GetAllOrders End Time", endTime);
    console.log("Function GetAllOrders Total Time Taken", endTime - startTime);

    res.json({ 
      orders: result.rows,
      count: result.rows.length 
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Place order
export const placeOrder = async (req, res) => {
  const startTime = Date.now();
  console.log("Function PlaceOrder start Time", startTime);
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

    const endTime = Date.now();
    console.log("Function PlaceOrder End Time", endTime);
    console.log("Function PlaceOrder Total Time Taken", endTime - startTime);

    // Return complete order object with totals
    res.status(201).json({ 
      id: order.rows[0].id, 
      total_price: totalPrice,
      user_id: userId,
      created_at: order.rows[0].created_at,
      status: order.rows[0].status || 'pending',
      message: 'Order placed successfully'
    });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: err.message });
  } finally {
    client.release();
  }
};

// Get logged-in user orders
export const getMyOrders = async (req, res) => {
  const startTime = Date.now();
  console.log("Function GetMyOrders start Time", startTime);
  const userId = req.user.id;
  const orders = await pool.query('SELECT * FROM orders WHERE user_id=$1 ORDER BY created_at DESC', [userId]);
  const endTime = Date.now();
  console.log("Function GetMyOrders End Time", endTime);
  console.log("Function GetMyOrders Total Time Taken", endTime - startTime);
  
  res.json({ orders: orders.rows });
};


// Get single order with items
export const getOrderById = async (req, res) => {
  const startTime = Date.now();
  console.log("Function GetOrderById start Time", startTime);
  const { id } = req.params;
  const order = await pool.query('SELECT * FROM orders WHERE id=$1', [id]);
  if (!order.rows[0]) return res.status(404).json({ error: "Order not found" });

  const items = await pool.query('SELECT * FROM order_items WHERE order_id=$1', [id]);

  const endTime = Date.now();
  console.log("Function GetOrderById End Time", endTime);
  console.log("Function GetOrderById Total Time Taken", endTime - startTime);

  res.json({ ...order.rows[0], items: items.rows });
};

// Delete order
export const deleteOrder = async (req, res) => {
  const startTime = Date.now();
  console.log("Function DeleteOrder start Time", startTime);
  try {
    const { id } = req.params;

    // Delete order items first (foreign key constraint)
    await pool.query('DELETE FROM order_items WHERE order_id=$1', [id]);

    // Then delete the order
    const result = await pool.query('DELETE FROM orders WHERE id=$1 RETURNING *', [id]);

    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Order not found' });

    const endTime = Date.now();
    console.log("Function DeleteOrder End Time", endTime);
    console.log("Function DeleteOrder Total Time Taken", endTime - startTime);

    res.json({ message: 'Order deleted successfully', order: result.rows[0] });
  } catch (error) {
    console.error('DELETE ORDER ERROR:', error);
    res.status(500).json({ error: 'Failed to delete order: ' + error.message });
  }
};
