
import ApiError from "../utils/ApiError.js";
import { USER_ROLES } from "../utils/constants.js";

export const authorizeRoles = (...allowedRoles) => {
  const validRoles = Object.values(USER_ROLES);

  // Validate middleware configuration
  if (
    allowedRoles.length === 0 ||
    allowedRoles.some(
      (role) => !validRoles.includes(role)
    )
  ) {
    throw new Error(
      "Invalid authorization role configuration"
    );
  }

  return (req, res, next) => {
    // Authentication must run first
    if (!req.user) {
      return next(
        new ApiError(
          401,
          "Authentication required. Please log in."
        )
      );
    }

    // Check current database role
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          "You do not have permission to perform this action"
        )
      );
    }

    next();
  };
};

// Owner-only authorization
export const ownerOnly = authorizeRoles(
  USER_ROLES.OWNER
);

// Owner and manager authorization
export const ownerOrManager = authorizeRoles(
  USER_ROLES.OWNER,
  USER_ROLES.MANAGER
);
