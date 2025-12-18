import fs from "fs/promises";
import path from "path";
import { pool } from "../db/pool.js";

export const generateInvoice = async (orderId) => {
  const startTime =  Date.now()
  console.log("Function GenerateInvoice start Time",startTime)    
  const invoiceDir = path.join("src", "invoices");

  await fs.mkdir(invoiceDir, { recursive: true });

  const orderRes = await pool.query(
    `SELECT * FROM orders WHERE id=$1`,
    [orderId]
  );

  const itemsRes = await pool.query(
    `SELECT * FROM order_items WHERE order_id=$1`,
    [orderId]
  );

  const invoice = {
    order: orderRes.rows[0],
    items: itemsRes.rows,
    generatedAt: new Date().toISOString()
  };

  const filePath = path.join(invoiceDir, `order_${orderId}.json`);

  await fs.writeFile(filePath, JSON.stringify(invoice, null, 4));

  console.log("Invoice created:", filePath);
  const endTime =  Date.now()
  console.log("Function GenerateInvoice End Time",endTime)
  console.log("Function GenerateInvoice Total Time Taken",endTime - startTime)  
};
