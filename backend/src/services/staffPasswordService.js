
import bcrypt from "bcryptjs";

import { User } from "../models/index.js";

import {
  USER_ROLES,
} from "../utils/constants.js";

import ApiError from "../utils/ApiError.js";

const SAFE_FIELDS = [
  "_id",
  "storeId",
  "name",
  "username",
  "role",
  "status",
  "passwordChangedAt",
  "updatedAt",
].join(" ");

export const resetStaffPassword = async (
  owner,
  staffId,
  newPassword
) => {
  // 1. Verify owner access
  if (owner?.role !== USER_ROLES.OWNER) {
    throw new ApiError(403, "Access denied");
  }

  // 2. Validate password
  if (
    typeof newPassword !== "string" ||
    newPassword.length < 12 ||
    newPassword.trim().length === 0 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    throw new ApiError(400, "Invalid password");
  }

  // 3. Restrict reset to staff within owner's store
  const filter = {
    _id: staffId,
    storeId: owner.storeId,
    role: {
      $in: [
        USER_ROLES.MANAGER,
        USER_ROLES.STAFF,
      ],
    },
  };

  const staff = await User.findOne(filter)
    .select("+password tokenVersion");

  if (!staff) {
    throw new ApiError(
      404,
      "Staff account not found"
    );
  }

  // 4. Prevent reuse of current password
  const isSamePassword = await bcrypt.compare(
    newPassword,
    staff.password
  );

  if (isSamePassword) {
    throw new ApiError(
      400,
      "New password must be different from the current password"
    );
  }

  // 5. Hash the new password
  const saltRounds = Number(
    process.env.BCRYPT_SALT_ROUNDS || 12
  );

  const hashedPassword = await bcrypt.hash(
    newPassword,
    saltRounds
  );

  // 6. Atomically update password and invalidate sessions
  const updatedStaff = await User.findOneAndUpdate(
    {
      ...filter,
      password: staff.password,
    },
    {
      $set: {
        password: hashedPassword,
        passwordChangedAt: new Date(),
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
    .select(SAFE_FIELDS)
    .lean();

  if (!updatedStaff) {
    throw new ApiError(
      409,
      "Account details changed. Please try again."
    );
  }

  // 7. Return safe account information
  return updatedStaff;
};
