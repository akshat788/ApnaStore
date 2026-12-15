
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  resetStaffPassword,
} from "../services/staffPasswordService.js";

export const changeStaffPassword = asyncHandler(
  async (req, res) => {
    const { newPassword } = req.body;

    const staff = await resetStaffPassword(
      req.user,
      req.params.id,
      newPassword
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        staff,
        "Staff password reset successfully. Previous sessions have been invalidated."
      )
    );
  }
);
