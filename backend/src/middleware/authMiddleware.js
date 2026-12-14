
import mongoose from "mongoose";

import { User, Store } from "../models/index.js";
import { USER_STATUS } from "../utils/constants.js";
import { verifyAccessToken } from "../utils/jwt.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const protect = asyncHandler(
  async (req, res, next) => {
    const authorization = req.headers.authorization;

    // Check Authorization header
    if (
      typeof authorization !== "string" ||
      !/^Bearer\s+\S+$/i.test(authorization)
    ) {
      throw new ApiError(
        401,
        "Authentication required. Please log in."
      );
    }

    // Extract access token
    const token = authorization.split(/\s+/)[1];

    // Verify JWT
    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch (error) {
      if (error.name === "TokenExpiredError") {
        throw new ApiError(
          401,
          "Session expired. Please log in again."
        );
      }

      throw new ApiError(
        401,
        "Invalid authentication token"
      );
    }

    // Validate token identifiers
    if (
      !mongoose.isObjectIdOrHexString(decoded.sub) ||
      !mongoose.isObjectIdOrHexString(decoded.storeId) ||
      !Number.isInteger(decoded.iat)
    ) {
      throw new ApiError(
        401,
        "Invalid authentication token"
      );
    }

    // Find current user
    const user = await User.findOne({
      _id: decoded.sub,
      storeId: decoded.storeId,
    }).select(
      "storeId name username email phone role status permissions preferredLanguage passwordChangedAt lastLoginAt"
    );

    if (!user) {
      throw new ApiError(
        401,
        "User account no longer exists"
      );
    }

    // Check account status
    if (user.status !== USER_STATUS.ACTIVE) {
      throw new ApiError(
        403,
        "Your account is inactive"
      );
    }

    // Reject tokens issued before a password change
    if (user.passwordChangedAt) {
      const changedAt = Math.floor(
        user.passwordChangedAt.getTime() / 1000
      );

      if (decoded.iat < changedAt) {
        throw new ApiError(
          401,
          "Password changed. Please log in again."
        );
      }
    }

    // Verify store status
    const store = await Store.findOne({
      _id: user.storeId,
      isActive: true,
    }).select(
      "name nameHindi logoUrl currency timezone defaultLanguage billPrefix"
    );

    if (!store) {
      throw new ApiError(
        403,
        "Store is currently unavailable"
      );
    }

    // Attach authenticated information
    req.user = user;
    req.store = store;
    req.storeId = user.storeId;

    next();
  }
);
