import { pool } from '../db/pool.js';

// Get user's invoice (all orders with items)
export const getUserInvoice = async (req, res) => {
  const startTime = Date.now();
  console.log("Function getUserInvoice start Time", startTime);
  const userId = req.user.id;

  try {
    // Get user details
    const userResult = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Get all orders for this user with order items
    const ordersResult = await pool.query(
      `SELECT 
        o.id, 
        o.total_price, 
        o.status, 
        o.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'quantity', oi.quantity,
              'price', oi.price,
              'product_name', COALESCE(p.name, 'Removed Product')
            )
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'
        ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = $1
       GROUP BY o.id, o.total_price, o.status, o.created_at
       ORDER BY o.created_at DESC`,
      [userId]
    );

    const orders = ordersResult.rows;

    // Calculate totals
    const totalAmount = orders.reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0);
    const totalOrders = orders.length;
    const invoiceDate = new Date().toISOString().split('T')[0];

    const invoiceData = {
      invoice_number: `INV-${userId}-${Date.now()}`,
      invoice_date: invoiceDate,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      orders: orders.map(order => ({
        order_id: order.id,
        order_date: new Date(order.created_at).toISOString().split('T')[0],
        status: order.status,
        items: order.items,
        total_price: parseFloat(order.total_price)
      })),
      summary: {
        total_orders: totalOrders,
        total_amount: parseFloat(totalAmount.toFixed(2)),
        currency: 'PKR'
      }
    };

    const endTime = Date.now();
    console.log("Function getUserInvoice End Time", endTime);
    console.log("Function getUserInvoice Total Time Taken", endTime - startTime);

    res.status(200).json({
      success: true,
      data: invoiceData,
      message: 'Invoice generated successfully'
    });

  } catch (err) {
    console.error('Invoice generation error:', err);
    res.status(500).json({ error: err.message });
  }
};

// Download invoice as JSON (for frontend PDF generation)
export const downloadInvoiceJSON = async (req, res) => {
  const startTime = Date.now();
  console.log("Function downloadInvoiceJSON start Time", startTime);
  const userId = req.user.id;

  try {
    // Get user details
    const userResult = await pool.query(
      'SELECT id, name, email, role FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Get all orders for this user with order items
    const ordersResult = await pool.query(
      `SELECT 
        o.id, 
        o.total_price, 
        o.status, 
        o.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', oi.product_id,
              'quantity', oi.quantity,
              'price', oi.price,
              'product_name', COALESCE(p.name, 'Removed Product')
            )
          ) FILTER (WHERE oi.id IS NOT NULL),
          '[]'
        ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       LEFT JOIN products p ON oi.product_id = p.id
       WHERE o.user_id = $1
       GROUP BY o.id, o.total_price, o.status, o.created_at
       ORDER BY o.created_at DESC`,
      [userId]
    );

    const orders = ordersResult.rows;

    // Calculate totals
    const totalAmount = orders.reduce((sum, order) => sum + parseFloat(order.total_price || 0), 0);
    const totalOrders = orders.length;
    const invoiceDate = new Date().toISOString().split('T')[0];

    const invoiceData = {
      invoice_number: `INV-${userId}-${Date.now()}`,
      invoice_date: invoiceDate,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      orders: orders.map(order => ({
        order_id: order.id,
        order_date: new Date(order.created_at).toISOString().split('T')[0],
        status: order.status,
        items: order.items,
        total_price: parseFloat(order.total_price)
      })),
      summary: {
        total_orders: totalOrders,
        total_amount: parseFloat(totalAmount.toFixed(2)),
        currency: 'PKR'
      }
    };

    const endTime = Date.now();
    console.log("Function downloadInvoiceJSON End Time", endTime);
    console.log("Function downloadInvoiceJSON Total Time Taken", endTime - startTime);

    // Return as downloadable JSON file
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${user.name}-${invoiceDate}.json"`);
    res.json(invoiceData);

  } catch (err) {
    console.error('Invoice download error:', err);
    res.status(500).json({ error: err.message });
  }
};
