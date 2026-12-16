import {
  getProfilePicture,
} from "../services/profilePictureService.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

import { loginUser } from "../services/authService.js";

// Login user
export const login = asyncHandler(
  async (req, res) => {
    const { username, password } = req.body;

    const result = await loginUser({
      username,
      password,
    });

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        result,
        "Login successful"
      )
    );
  }
);

// Get authenticated user
export const getMe = asyncHandler(
  async (req, res) => {
    const user = req.user;
    const profilePicture = await getProfilePicture(user);
    const safeUser = {
      _id: user._id,
      storeId: user.storeId,
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
      profilePicture,
      role: user.role,
      status: user.status,
      permissions: user.permissions,
      preferredLanguage: user.preferredLanguage,
      lastLoginAt: user.lastLoginAt,
    };

    res.set("Cache-Control", "no-store");

    return res.status(200).json(
      new ApiResponse(
        200,
        {
          user: safeUser,
          store: req.store,
        },
        "User profile retrieved successfully"
      )
    );
  }
);
