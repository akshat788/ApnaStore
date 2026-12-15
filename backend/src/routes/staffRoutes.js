
import { Router } from "express";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  ownerOnly,
} from "../middleware/authorizeMiddleware.js";

import {
  validateCreateStaff,
  validateStaffQuery,
  validateStaffId,
  validateUpdateStaff,
} from "../validators/staffValidator.js";

import {
  validateStaffStatus,
} from "../validators/staffStatusValidator.js";

import {
  validateStaffPassword,
} from "../validators/staffPasswordValidator.js";

import {
  createStaff,
  getStaff,
  getStaffById,
  updateStaff,
} from "../controllers/staffController.js";

import {
  changeStaffStatus,
} from "../controllers/staffStatusController.js";

import {
  changeStaffPassword,
} from "../controllers/staffPasswordController.js";

const router = Router();

// All staff management routes are owner-only
router.use(protect, ownerOnly);

// Create staff account
router.post(
  "/",
  validateCreateStaff,
  createStaff
);

// Retrieve staff accounts
router.get(
  "/",
  validateStaffQuery,
  getStaff
);

// Retrieve individual staff account
router.get(
  "/:id",
  validateStaffId,
  getStaffById
);

// Update staff details and permissions
router.patch(
  "/:id",
  validateStaffId,
  validateUpdateStaff,
  updateStaff
);

// Activate or deactivate staff account
router.patch(
  "/:id/status",
  validateStaffId,
  validateStaffStatus,
  changeStaffStatus
);

// Reset staff password
router.patch(
  "/:id/reset-password",
  validateStaffId,
  validateStaffPassword,
  changeStaffPassword
);

export default router;
