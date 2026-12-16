import express from "express";
import {
  getBlogPosts,
  upsertBlogPost,
  deleteBlogPost,
} from "../controllers/blog.controller.js";
import { protect } from "../middleware/auth.middleware.js";
import { requirePermission } from "../middleware/permission.middleware.js";

const router = express.Router();

router.get("/", getBlogPosts);
router.put("/:slug", protect, requirePermission("about"), upsertBlogPost);
router.delete("/:slug", protect, requirePermission("about"), deleteBlogPost);

export default router;
