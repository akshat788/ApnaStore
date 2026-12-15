
import { User } from "../models/index.js";

import {
  USER_ROLES,
  USER_STATUS,
} from "../utils/constants.js";

import ApiError from "../utils/ApiError.js";

const SAFE_FIELDS = [
  "_id",
  "storeId",
  "name",
  "username",
  "email",
  "phone",
  "role",
  "status",
  "permissions",
  "preferredLanguage",
  "lastLoginAt",
  "createdBy",
  "createdAt",
  "updatedAt",
].join(" ");

export const updateStaffStatus = async (
  owner,
  staffId,
  status
) => {
  // 1. Verify owner access
  if (owner?.role !== USER_ROLES.OWNER) {
    throw new ApiError(403, "Access denied");
  }

  // 2. Validate requested status
  if (!Object.values(USER_STATUS).includes(status)) {
    throw new ApiError(400, "Invalid account status");
  }

  // 3. Restrict operation to staff within owner's store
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

  // 4. Prepare status update
  const updates = {
    $set: {
      status,
    },
  };

  // Invalidate existing sessions on deactivation
  if (status === USER_STATUS.INACTIVE) {
    updates.$inc = {
      tokenVersion: 1,
    };
  }

  // 5. Perform atomic update only if status changes
  const updatedStaff = await User.findOneAndUpdate(
    {
      ...filter,
      status: { $ne: status },
    },
    updates,
    {
      new: true,
      runValidators: true,
    }
  )
    .select(SAFE_FIELDS)
    .lean();

  if (updatedStaff) {
    return {
      staff: updatedStaff,
      changed: true,
    };
  }

  // 6. Check whether account already has requested status
  const existingStaff = await User.findOne(filter)
    .select(SAFE_FIELDS)
    .lean();

  if (!existingStaff) {
    throw new ApiError(
      404,
      "Staff account not found"
    );
  }

  if (existingStaff.status !== status) {
    throw new ApiError(
      409,
      "Account status changed. Refresh and try again."
    );
  }

  return {
    staff: existingStaff,
    changed: false,
  };
};
