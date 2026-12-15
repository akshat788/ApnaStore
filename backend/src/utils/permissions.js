
import { USER_ROLES } from "./constants.js";

export const PERMISSION_KEYS = Object.freeze([
  "canManageProducts",
  "canManageInventory",
  "canManageKhata",
  "canViewProfit",
  "canManageExpenses",
  "canCancelBills",
]);

export const getDefaultPermissions = (role) => {
  const isOwner = role === USER_ROLES.OWNER;
  const isManager = role === USER_ROLES.MANAGER;

  return {
    canManageProducts: isOwner || isManager,
    canManageInventory: isOwner || isManager,
    canManageKhata: isOwner || isManager,
    canViewProfit: isOwner,
    canManageExpenses: isOwner,
    canCancelBills: isOwner,
  };
};

export const resolvePermissions = (
  role,
  customPermissions = {}
) => {
  const permissions = getDefaultPermissions(role);

  for (const key of PERMISSION_KEYS) {
    if (typeof customPermissions[key] === "boolean") {
      permissions[key] = customPermissions[key];
    }
  }

  // Owner always retains full permissions
  if (role === USER_ROLES.OWNER) {
    return getDefaultPermissions(role);
  }

  // Staff cannot view profit information
  if (role === USER_ROLES.STAFF) {
    permissions.canViewProfit = false;
  }

  return permissions;
};
