
import { Router } from "express";

import {
  protect,
} from "../middleware/authMiddleware.js";

import {
  requireAction,
} from "../middleware/permissionMiddleware.js";

import {
  ACTIONS,
} from "../config/permissionConfig.js";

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

// All staff management routes require owner access
router.use(
  protect,
  requireAction(ACTIONS.MANAGE_STAFF)
);

// Create staff account
router.post(
  "/",
  validateCreateStaff,
  createStaff
);

// List staff accounts
router.get(
  "/",
  validateStaffQuery,
  getStaff
);

// Retrieve staff account
router.get(
  "/:id",
  validateStaffId,
  getStaffById
);

// Update staff account
router.patch(
  "/:id",
  validateStaffId,
  validateUpdateStaff,
  updateStaff
);

// Activate or deactivate account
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
