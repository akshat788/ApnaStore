
import bcrypt from "bcryptjs";

import {
  User,
  Store,
} from "../models/index.js";

import {
  USER_STATUS,
} from "../utils/constants.js";

import ApiError from "../utils/ApiError.js";

import {
  generateAccessToken,
} from "../utils/jwt.js";

// Used to reduce timing differences when
// a username does not exist.
const dummyHash = bcrypt.hashSync(
  "apnastore-dummy-password",
  Number(process.env.BCRYPT_SALT_ROUNDS || 12)
);

export const loginUser = async ({
  username,
  password,
}) => {
  // Password is excluded by default
  // in the User model.
  const user = await User.findOne({
    username,
  }).select("+password +profilePicture");

  if (!user) {
    await bcrypt.compare(password, dummyHash);

    throw new ApiError(
      401,
      "Invalid username or password"
    );
  }

  const isPasswordValid =
    await user.comparePassword(password);

  if (!isPasswordValid) {
    throw new ApiError(
      401,
      "Invalid username or password"
    );
  }

  // Check whether the account is active
  if (user.status !== USER_STATUS.ACTIVE) {
    throw new ApiError(
      403,
      "Your account is inactive. Contact the store owner."
    );
  }

  // Verify associated store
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

  // Update last login timestamp
  const lastLoginAt = new Date();

  const result = await User.updateOne(
    {
      _id: user._id,
      storeId: user.storeId,
      status: USER_STATUS.ACTIVE,
      password: user.password,
    },
    {
      $set: {
        lastLoginAt,
      },
    }
  );

  if (result.matchedCount !== 1) {
    throw new ApiError(
      401,
      "Account details changed. Please sign in again."
    );
  }

  // Generate authentication token
  const accessToken = generateAccessToken(user);

  // Explicitly select safe response fields
  const safeUser = {
    _id: user._id,
    storeId: user.storeId,
    name: user.name,
    username: user.username,
    email: user.email,
    phone: user.phone,
    profilePicture: user.profilePicture || "",
    role: user.role,
    status: user.status,
    permissions: user.permissions,
    preferredLanguage: user.preferredLanguage,
    lastLoginAt,
  };

  return {
    accessToken,
    tokenType: "Bearer",
    user: safeUser,
    store,
  };
};
