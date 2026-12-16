import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { USER_STATUS } from "../utils/constants.js";

import {
  processProfilePicture,
} from "../utils/imageProcessor.js";

const getAccountFilter = (user) => {
  if (!user?._id || !user?.storeId) {
    throw new ApiError(401, "Authentication required");
  }

  const tokenVersion = user.tokenVersion ?? 0;

  return {
    _id: user._id,
    storeId: user.storeId,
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
};

export const getProfilePicture = async (user) => {
  const account = await User.findOne(
    getAccountFilter(user)
  )
    .select("profilePicture")
    .lean();

  if (!account) {
    throw new ApiError(
      401,
      "Account unavailable or session invalidated"
    );
  }

  return account.profilePicture || "";
};

const saveProfilePicture = async (user, profilePicture) => {
  const account = await User.findOneAndUpdate(
    getAccountFilter(user),

    {
      $set: { profilePicture },
    },

    {
      returnDocument: "after",
      runValidators: true,
    }
  )
    .select("profilePicture")
    .lean();

  if (!account) {
    throw new ApiError(
      401,
      "Account unavailable or session invalidated"
    );
  }

  return {
    _id: account._id,
    profilePicture: account.profilePicture || "",
  };
};

export const updateProfilePicture = async (user, imageData) => {
  getAccountFilter(user);

  const processedImage =
    await processProfilePicture(imageData);

  return saveProfilePicture(user, processedImage);
};

export const removeProfilePicture = async (user) => {
  return saveProfilePicture(user, "");
};