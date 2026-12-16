
import bcrypt from "bcryptjs";

import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { USER_STATUS } from "../utils/constants.js";

export const changeUserPassword = async (
  authenticatedUser,
  passwordData
) => {
  if (
    !authenticatedUser?._id ||
    !authenticatedUser?.storeId
  ) {
    throw new ApiError(401, "Authentication required");
  }

  const { currentPassword, newPassword } = passwordData;

  if (
    typeof currentPassword !== "string" ||
    currentPassword.length === 0 ||
    Buffer.byteLength(currentPassword, "utf8") > 72 ||
    typeof newPassword !== "string" ||
    newPassword.length < 12 ||
    newPassword.trim().length === 0 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    throw new ApiError(400, "Invalid password data");
  }

  const tokenVersion = authenticatedUser.tokenVersion ?? 0;

  const filter = {
    _id: authenticatedUser._id,
    storeId: authenticatedUser.storeId,
    status: USER_STATUS.ACTIVE,
    ...(tokenVersion === 0
      ? {
          $or: [
            { tokenVersion: 0 },
            { tokenVersion: { $exists: false } },
          ],
        }
      : { tokenVersion }),
  };

  const user = await User.findOne(filter)
    .select("+password tokenVersion");

  if (!user) {
    throw new ApiError(
      401,
      "Account unavailable or session invalidated"
    );
  }

  const isCurrentPasswordValid = await bcrypt.compare(
    currentPassword,
    user.password
  );

  if (!isCurrentPasswordValid) {
    throw new ApiError(
      400,
      "Current password is incorrect"
    );
  }

  const isSamePassword = await bcrypt.compare(
    newPassword,
    user.password
  );

  if (isSamePassword) {
    throw new ApiError(
      400,
      "New password must differ from current password"
    );
  }

  const saltRounds = Number(
    process.env.BCRYPT_SALT_ROUNDS || 12
  );

  const hashedPassword = await bcrypt.hash(
    newPassword,
    saltRounds
  );

  const passwordChangedAt = new Date();

  // Atomic update prevents concurrent password changes
  const updatedUser = await User.findOneAndUpdate(
    {
      ...filter,
      password: user.password,
    },
    {
      $set: {
        password: hashedPassword,
        passwordChangedAt,
      },
      $inc: {
        tokenVersion: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .select("_id passwordChangedAt")
    .lean();

  if (!updatedUser) {
    throw new ApiError(
      409,
      "Account changed during this request. Please log in again."
    );
  }

  return {
    passwordChangedAt: updatedUser.passwordChangedAt,
    requiresLogin: true,
  };
};
