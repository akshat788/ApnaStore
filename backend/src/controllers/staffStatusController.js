
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  USER_STATUS,
} from "../utils/constants.js";

import {
  updateStaffStatus,
} from "../services/staffStatusService.js";

export const changeStaffStatus = asyncHandler(
  async (req, res) => {
    const { status } = req.body;

    const result = await updateStaffStatus(
      req.user,
      req.params.id,
      status
    );

    let message;

    if (!result.changed) {
      message = `Staff account is already ${status}`;
    } else {
      message =
        status === USER_STATUS.ACTIVE
          ? "Staff account activated successfully"
          : "Staff account deactivated successfully";
    }

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        result.staff,
        message
      )
    );
  }
);
