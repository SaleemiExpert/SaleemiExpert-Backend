import express from "express";
import {
  trackVisit,
  getVisitorStats,
} from "../controllers/visitor.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/permission.middleware.js";

const router = express.Router();

// Public — the website sends one beacon per page view.
router.post("/track", trackVisit);

// Admin — visitor statistics (Dashboard permission).
router.get("/stats", protect, requirePermission("dashboard"), getVisitorStats);

export default router;
