import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import {
  updateProfilePicture,
  removeProfilePicture,
} from "../services/profilePictureService.js";

export const uploadProfilePicture = asyncHandler(
  async (req, res) => {
    const result = await updateProfilePicture(
      req.user,
      req.body.profilePicture
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Profile picture updated successfully"
      )
    );
  }
);

export const deleteProfilePicture = asyncHandler(
  async (req, res) => {
    const result = await removeProfilePicture(
      req.user
    );

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Profile picture removed successfully"
      )
    );
  }
);