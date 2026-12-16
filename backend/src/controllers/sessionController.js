
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";

import {
  invalidateAllSessions,
} from "../services/sessionService.js";

export const logoutAllDevices = asyncHandler(
  async (req, res) => {
    if (
      req.body !== undefined &&
      (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body) ||
        Object.keys(req.body).length > 0
      )
    ) {
      throw new ApiError(
        400,
        "Logout from all devices does not accept request data"
      );
    }

    const result = await invalidateAllSessions(
      req.user
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Logged out from all devices successfully"
      )
    );
  }
);
