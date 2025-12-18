import { Queue } from "bullmq";
import dotenv from "dotenv";
dotenv.config();

export const orderQueue = new Queue("orderQueue", {
  connection: {
    host: "127.0.0.1",
    port: 6379
  }
});
