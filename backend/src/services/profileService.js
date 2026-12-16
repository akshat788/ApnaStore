
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { USER_STATUS } from "../utils/constants.js";

const PROFILE_FIELDS = Object.freeze([
  "name",
  "email",
  "phone",
  "preferredLanguage",
]);

const SAFE_USER_FIELDS = [
  "_id",
  "profilePicture",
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
  "createdAt",
  "updatedAt",
].join(" ");

export const updateUserProfile = async (
  authenticatedUser,
  profileData
) => {
  if (
    !authenticatedUser?._id ||
    !authenticatedUser?.storeId
  ) {
    throw new ApiError(
      401,
      "Authentication required"
    );
  }

  const updates = {};

  for (const field of PROFILE_FIELDS) {
    if (Object.hasOwn(profileData, field)) {
      updates[field] = profileData[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(
      400,
      "No valid profile fields provided"
    );
  }

  const tokenVersion =
    authenticatedUser.tokenVersion ?? 0;

  const user = await User.findOneAndUpdate(
    {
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
    },
    {
      $set: updates,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  )
    .select(SAFE_USER_FIELDS)
    .lean();

  if (!user) {
    throw new ApiError(
      401,
      "Account unavailable or session invalidated"
    );
  }

  return user;
};
