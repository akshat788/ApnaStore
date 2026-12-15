
import mongoose from "mongoose";

import { User, Store } from "../models/index.js";

import { USER_STATUS } from "../utils/constants.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

import {
  verifyAccessToken,
} from "../utils/jwt.js";

export const protect = asyncHandler(
  async (req, res, next) => {
    const authorization = req.headers.authorization;

    // 1. Validate authorization header
    if (
      !authorization ||
      !/^Bearer\s+\S+$/i.test(authorization)
    ) {
      throw new ApiError(
        401,
        "Authentication required"
      );
    }

    const token = authorization.split(/\s+/)[1];

    // 2. Verify access token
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
        "Invalid access token"
      );
    }

    // 3. Validate token payload
    if (
      !mongoose.isObjectIdOrHexString(decoded.sub) ||
      !mongoose.isObjectIdOrHexString(decoded.storeId) ||
      !Number.isSafeInteger(decoded.iat) ||
      !Number.isSafeInteger(decoded.tokenVersion) ||
      decoded.tokenVersion < 0
    ) {
      throw new ApiError(
        401,
        "Invalid access token"
      );
    }

    // 4. Retrieve current user details
    const user = await User.findOne({
      _id: decoded.sub,
      storeId: decoded.storeId,
    }).select(
      "storeId name username email phone role status " +
      "permissions preferredLanguage passwordChangedAt " +
      "lastLoginAt tokenVersion"
    );

    if (!user) {
      throw new ApiError(
        401,
        "User account not found"
      );
    }

    // 5. Block inactive accounts
    if (user.status !== USER_STATUS.ACTIVE) {
      throw new ApiError(
        403,
        "Your account is inactive. Contact the store owner."
      );
    }

    // 6. Verify session version
    const currentTokenVersion =
      user.tokenVersion ?? 0;

    if (
      decoded.tokenVersion !== currentTokenVersion
    ) {
      throw new ApiError(
        401,
        "Session invalidated. Please log in again."
      );
    }

    // 7. Check password modification
    if (user.passwordChangedAt) {
      const passwordChangedTimestamp = Math.floor(
        user.passwordChangedAt.getTime() / 1000
      );

      if (decoded.iat < passwordChangedTimestamp) {
        throw new ApiError(
          401,
          "Password changed. Please log in again."
        );
      }
    }

    // 8. Verify store availability
    const store = await Store.findOne({
      _id: user.storeId,
      isActive: true,
    }).select(
      "name nameHindi logoUrl currency timezone " +
      "defaultLanguage billPrefix"
    );

    if (!store) {
      throw new ApiError(
        403,
        "Store is unavailable or inactive"
      );
    }

    // 9. Attach authenticated request information
    req.user = user;
    req.store = store;
    req.storeId = user.storeId;

    next();
  }
);
