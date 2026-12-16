
import mongoose from "mongoose";

import ApiError from "./ApiError.js";

import {
  USER_ROLES,
  USER_STATUS,
} from "./constants.js";

import {
  ACTIONS,
  PERMISSIONS,
} from "../config/permissionConfig.js";

import {
  canPerformAction,
  hasPermission,
} from "../middleware/permissionMiddleware.js";

// Validate authenticated user context
export const assertAuthenticatedUser = (user) => {
  if (
    !user ||
    !mongoose.isObjectIdOrHexString(user._id) ||
    !mongoose.isObjectIdOrHexString(user.storeId)
  ) {
    throw new ApiError(
      401,
      "Authentication required"
    );
  }

  if (
    user.status !== USER_STATUS.ACTIVE ||
    !Object.values(USER_ROLES).includes(user.role)
  ) {
    throw new ApiError(
      403,
      "Account is not authorized"
    );
  }

  return user;
};

// Enforce authorization inside services
export const assertActionAllowed = (user, action) => {
  assertAuthenticatedUser(user);

  if (!canPerformAction(user, action)) {
    throw new ApiError(
      403,
      "You are not authorized to perform this action"
    );
  }

  return true;
};

// Enforce an individual permission
export const assertPermissionAllowed = (
  user,
  permission
) => {
  assertAuthenticatedUser(user);

  if (!hasPermission(user, permission)) {
    throw new ApiError(
      403,
      "You do not have the required permission"
    );
  }

  return true;
};

// Build a store-scoped database filter
export const buildStoreFilter = (
  user,
  additionalFilters = {}
) => {
  assertAuthenticatedUser(user);

  if (
    !additionalFilters ||
    typeof additionalFilters !== "object" ||
    Array.isArray(additionalFilters)
  ) {
    throw new ApiError(
      400,
      "Invalid database filter"
    );
  }

  if (Object.hasOwn(additionalFilters, "storeId")) {
    throw new ApiError(
      400,
      "Store scope cannot be overridden"
    );
  }

  return {
    ...additionalFilters,
    storeId: user.storeId,
  };
};

// Verify that a resource belongs to the user's store
export const assertStoreOwnership = (
  user,
  resource
) => {
  assertAuthenticatedUser(user);

  if (
    !resource ||
    !mongoose.isObjectIdOrHexString(resource.storeId) ||
    resource.storeId.toString() !==
      user.storeId.toString()
  ) {
    throw new ApiError(
      404,
      "Resource not found"
    );
  }

  return true;
};

// Generate effective permissions
export const getEffectivePermissions = (user) => {
  assertAuthenticatedUser(user);

  return Object.fromEntries(
    Object.values(PERMISSIONS).map(
      (permission) => [
        permission,
        hasPermission(user, permission),
      ]
    )
  );
};

// Generate effective business capabilities
export const getUserCapabilities = (user) => {
  assertAuthenticatedUser(user);

  return Object.fromEntries(
    Object.values(ACTIONS).map(
      (action) => [
        action,
        canPerformAction(user, action),
      ]
    )
  );
};

// Check access to sensitive financial information
export const canViewProfit = (user) => {
  return canPerformAction(
    user,
    ACTIONS.VIEW_PROFIT
  );
};
