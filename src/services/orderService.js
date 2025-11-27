import { orderQueue } from "../jobs/queue.js";

export const pushOrderJob = async (orderId) => {
  await orderQueue.add("generateInvoice", { orderId });
};
