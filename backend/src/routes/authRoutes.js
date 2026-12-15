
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

// Authenticate user
router.post(
  "/login",
  authLimiter,
  validateLogin,
  login
);

// Retrieve authenticated user profile
router.get(
  "/me",
  protect,
  getMe
);

export default router;
