
import ApiError from "../utils/ApiError.js";

import {
  USER_ROLES,
  USER_STATUS,
} from "../utils/constants.js";

import {
  ACTION_POLICIES,
  PERMISSIONS,
} from "../config/permissionConfig.js";

const VALID_PERMISSIONS = Object.freeze(
  Object.values(PERMISSIONS)
);

const isActiveUser = (user) =>
  Boolean(
    user &&
    user.status === USER_STATUS.ACTIVE &&
    Object.values(USER_ROLES).includes(user.role)
  );

// Check an individual permission
export const hasPermission = (user, permission) => {
  if (
    !isActiveUser(user) ||
    !VALID_PERMISSIONS.includes(permission)
  ) {
    return false;
  }

  // Owner has all recognized permissions
  if (user.role === USER_ROLES.OWNER) {
    return true;
  }

  // Staff must never access profit information
  if (
    user.role === USER_ROLES.STAFF &&
    permission === PERMISSIONS.VIEW_PROFIT
  ) {
    return false;
  }

  return user.permissions?.[permission] === true;
};

// Check whether a user can perform an action
export const canPerformAction = (user, action) => {
  if (
    !isActiveUser(user) ||
    !Object.hasOwn(ACTION_POLICIES, action)
  ) {
    return false;
  }

  const policy = ACTION_POLICIES[action];

  if (!policy.roles.includes(user.role)) {
    return false;
  }

  if (policy.permission === null) {
    return true;
  }

  return hasPermission(user, policy.permission);
};

// Validate authenticated account
const validateAccount = (req, next) => {
  if (!req.user) {
    next(new ApiError(
      401,
      "Authentication required"
    ));

    return false;
  }

  if (!isActiveUser(req.user)) {
    next(new ApiError(
      403,
      "Account is not authorized"
    ));

    return false;
  }

  return true;
};

// Require a specific permission
export const requirePermission = (permission) => {
  if (!VALID_PERMISSIONS.includes(permission)) {
    throw new Error(
      `Invalid permission configuration: ${permission}`
    );
  }

  return (req, res, next) => {
    if (!validateAccount(req, next)) {
      return;
    }

    if (!hasPermission(req.user, permission)) {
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

// Require permission to perform a business action
export const requireAction = (action) => {
  if (!Object.hasOwn(ACTION_POLICIES, action)) {
    throw new Error(
      `Invalid action configuration: ${action}`
    );
  }

  return (req, res, next) => {
    if (!validateAccount(req, next)) {
      return;
    }

    if (!canPerformAction(req.user, action)) {
      return next(
        new ApiError(
          403,
          "You are not authorized to perform this action"
        )
      );
    }

    next();
  };
};
