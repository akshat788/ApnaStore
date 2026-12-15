
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  createStaffAccount,
  getStaffAccounts,
  getStaffAccountById,
  updateStaffAccount,
} from "../services/staffService.js";

// Create staff account
export const createStaff = asyncHandler(
  async (req, res) => {
    const staff = await createStaffAccount(
      req.user,
      req.body
    );

    res.set("Cache-Control", "no-store");

    return res.status(201).json(
      new ApiResponse(
        201,
        staff,
        "Staff account created successfully"
      )
    );
  }
);

// Retrieve staff accounts
export const getStaff = asyncHandler(
  async (req, res) => {
    const result = await getStaffAccounts(
      req.user,
      req.staffQuery
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Staff accounts retrieved successfully"
      )
    );
  }
);

// Retrieve individual staff account
export const getStaffById = asyncHandler(
  async (req, res) => {
    const staff = await getStaffAccountById(
      req.user,
      req.params.id
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        staff,
        "Staff account retrieved successfully"
      )
    );
  }
);

// Update staff account
export const updateStaff = asyncHandler(
  async (req, res) => {
    const staff = await updateStaffAccount(
      req.user,
      req.params.id,
      req.body
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        staff,
        "Staff account updated successfully"
      )
    );
  }
);
