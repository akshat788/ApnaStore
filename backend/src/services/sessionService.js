
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import { USER_STATUS } from "../utils/constants.js";

export const invalidateAllSessions = async (
  authenticatedUser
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

  const tokenVersion =
    authenticatedUser.tokenVersion ?? 0;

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

  const updatedUser = await User.findOneAndUpdate(
    filter,
    {
      $inc: {
        tokenVersion: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .select("_id")
    .lean();

  if (!updatedUser) {
    throw new ApiError(
      401,
      "Account unavailable or session already invalidated"
    );
  }

  return {
    sessionsInvalidated: true,
    requiresLogin: true,
  };
};
