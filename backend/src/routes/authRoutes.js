
import { Router } from "express";

import {
  login,
  getMe,
} from "../controllers/authController.js";

import {
  validateLogin,
} from "../validators/authValidator.js";

import {
  authLimiter,
} from "../middleware/securityMiddleware.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.post(
  "/login",
  authLimiter,
  validateLogin,
  login
);

// Protected routes
router.get(
  "/me",
  protect,
  getMe
);

export default router;
