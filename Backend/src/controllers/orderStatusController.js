import { pool } from "../db/pool.js";

export const updateOrderStatus = async (req, res) => {
  const startTime =  Date.now()
  console.log("Function UpdateOrderStatus start Time",startTime)  
  try {
    const orderId = req.params.id;
    const { status } = req.body;

    const allowed = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status value" });
    }

    const result = await pool.query(
      `UPDATE orders SET status=$1 WHERE id=$2 RETURNING *`,
      [status, orderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({
      message: "Order status updated successfully",
      order: result.rows[0]
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
  const endTime =  Date.now()
  console.log("Function UpdateOrderStatus End Time",endTime)
  console.log("Function UpdateOrderStatus Total Time Taken",endTime - startTime)  
};
