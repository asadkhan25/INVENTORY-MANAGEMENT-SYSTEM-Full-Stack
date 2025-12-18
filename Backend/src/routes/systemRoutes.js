import express from "express";
import { getSystemInfo } from "../controllers/systemController.js";

const router = express.Router();

// GET /system/info
router.get("/info", getSystemInfo);

export default router;
