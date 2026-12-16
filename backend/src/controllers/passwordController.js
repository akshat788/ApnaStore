
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  changeUserPassword,
} from "../services/passwordService.js";

export const changePassword = asyncHandler(
  async (req, res) => {
    const result = await changeUserPassword(
      req.user,
      req.body
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Password changed successfully. Please log in again."
      )
    );
  }
);
