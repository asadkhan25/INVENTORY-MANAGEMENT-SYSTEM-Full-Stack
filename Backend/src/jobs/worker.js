import { Worker } from "bullmq";
import { generateInvoice } from "./invoiceGenerator.js";

new Worker(
  "orderQueue",
  async (job) => {
    console.log("Processing Job:", job.id);
    await generateInvoice(job.data.orderId);
  },
  {
    connection: { host: "127.0.0.1", port: 6379 },
  }
);
