
import {
  ROLES,
  PERMISSIONS,
  ACTIONS,
  ACTION_POLICIES,
  ROUTE_POLICIES,
} from "../config/permissionConfig.js";

const validRoles = Object.values(ROLES);

const validPermissions =
  Object.values(PERMISSIONS);

export function isActiveUser(user) {
  return Boolean(
    user &&
    user.status === "active" &&
    validRoles.includes(user.role)
  );
}

export function hasPermission(
  user,
  permission
) {
  if (!isActiveUser(user)) {
    return false;
  }

  if (!validPermissions.includes(permission)) {
    return false;
  }

  if (user.role === ROLES.OWNER) {
    return true;
  }

  if (
    user.role === ROLES.STAFF &&
    permission === PERMISSIONS.VIEW_PROFIT
  ) {
    return false;
  }

  return user.permissions?.[permission] === true;
}

export function canPerformAction(
  user,
  action
) {
  if (!isActiveUser(user)) {
    return false;
  }

  if (!Object.hasOwn(ACTION_POLICIES, action)) {
    return false;
  }

  const policy = ACTION_POLICIES[action];

  if (!policy.roles.includes(user.role)) {
    return false;
  }

  if (policy.permission === null) {
    return true;
  }

  return hasPermission(
    user,
    policy.permission
  );
}

export function canAccessRoute(
  user,
  path
) {
  if (!isActiveUser(user)) {
    return false;
  }

  if (typeof path !== "string") {
    return false;
  }

  const normalizedPath = path
    .split(/[?#]/)[0]
    .replace(/\/+$/, "") || "/";

  if (normalizedPath === "/") {
    return true;
  }

  const basePath =
    "/" + normalizedPath.split("/")[1];

  if (!Object.hasOwn(ROUTE_POLICIES, basePath)) {
    return false;
  }

  const action = ROUTE_POLICIES[basePath];

  return action === null ||
    canPerformAction(user, action);
}

export function getUserCapabilities(user) {
  return Object.fromEntries(
    Object.values(ACTIONS).map((action) => [
      action,
      canPerformAction(user, action),
    ])
  );
}

export function getEffectivePermissions(user) {
  return Object.fromEntries(
    validPermissions.map((permission) => [
      permission,
      hasPermission(user, permission),
    ])
  );
}

export function filterNavigationItems(
  items,
  user
) {
  if (!isActiveUser(user)) {
    return [];
  }

  return items.filter((item) => {
    if (
      item.id === "more" &&
      item.path === null
    ) {
      return true;
    }

    return canAccessRoute(user, item.path);
  });
}
