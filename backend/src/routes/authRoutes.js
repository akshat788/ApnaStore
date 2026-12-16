import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
  login,
  getMe,
} from "../controllers/authController.js";

import {
  updateProfile,
} from "../controllers/profileController.js";

import {
  changePassword,
} from "../controllers/passwordController.js";

import {
  logoutAllDevices,
} from "../controllers/sessionController.js";

import {
  uploadProfilePicture,
  deleteProfilePicture,
} from "../controllers/profilePictureController.js";

import {
  validateLogin,
} from "../validators/authValidator.js";

import {
  validateUpdateProfile,
} from "../validators/profileValidator.js";

import {
  validateChangePassword,
} from "../validators/passwordValidator.js";

import {
  validateProfilePicture,
  validateRemoveProfilePicture,
} from "../validators/profilePictureValidator.js";

import {
  authLimiter,
} from "../middleware/securityMiddleware.js";

import {
  protect,
} from "../middleware/authMiddleware.js";

const router = Router();

const passwordChangeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,

  keyGenerator: (req) => req.user._id.toString(),

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      statusCode: 429,
      message: "Too many password change attempts. Please try again later.",
      errors: [],
    });
  },
});

const profilePictureLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,

  keyGenerator: (req) => req.user._id.toString(),

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      statusCode: 429,
      message: "Too many profile picture requests. Please try again later.",
      errors: [],
    });
  },
});

// Login
router.post(
  "/login",
  authLimiter,
  validateLogin,
  login
);

// Get authenticated profile
router.get(
  "/me",
  protect,
  getMe
);

// Update personal profile
router.patch(
  "/profile",
  protect,
  validateUpdateProfile,
  updateProfile
);

// Upload or replace profile picture
router.patch(
  "/profile-picture",
  protect,
  profilePictureLimiter,
  validateProfilePicture,
  uploadProfilePicture
);

// Remove profile picture
router.delete(
  "/profile-picture",
  protect,
  profilePictureLimiter,
  validateRemoveProfilePicture,
  deleteProfilePicture
);

// Change personal password
router.patch(
  "/change-password",
  protect,
  passwordChangeLimiter,
  validateChangePassword,
  changePassword
);

// Logout from all devices
router.post(
  "/logout-all",
  protect,
  logoutAllDevices
);

export default router;