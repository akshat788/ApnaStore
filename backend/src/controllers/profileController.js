
import asyncHandler from "../utils/asyncHandler.js";

import ApiResponse from "../utils/ApiResponse.js";

import {
  updateUserProfile,
} from "../services/profileService.js";

export const updateProfile = asyncHandler(
  async (req, res) => {
    const user = await updateUserProfile(
      req.user,
      req.body
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        user,
        "Profile updated successfully"
      )
    );
  }
);
