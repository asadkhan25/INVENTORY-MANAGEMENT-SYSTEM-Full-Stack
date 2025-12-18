import express from "express";
import { updateOrderStatus } from "../controllers/orderStatusController.js";
import { authMiddleware, adminMiddleware } from "../middlewares/auth.js";
// import { isAdmin } from "../middlewares/isAdmin.js";

const router = express.Router();
// PUT /orders/:id/status  → Only admin
router.put("/:id/status", authMiddleware, adminMiddleware, updateOrderStatus);
// router.put("/:id/status", authenticate, isAdmin, updateOrderStatus);

export default router;
