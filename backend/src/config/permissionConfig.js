
import { USER_ROLES } from "../utils/constants.js";

export const PERMISSIONS = Object.freeze({
  MANAGE_PRODUCTS: "canManageProducts",
  MANAGE_INVENTORY: "canManageInventory",
  MANAGE_KHATA: "canManageKhata",
  VIEW_PROFIT: "canViewProfit",
  MANAGE_EXPENSES: "canManageExpenses",
  CANCEL_BILLS: "canCancelBills",
});

export const ACTIONS = Object.freeze({
  VIEW_PRODUCTS: "viewProducts",
  CREATE_BILL: "createBill",

  MANAGE_PRODUCTS: "manageProducts",
  MANAGE_INVENTORY: "manageInventory",
  MANAGE_KHATA: "manageKhata",
  VIEW_PROFIT: "viewProfit",
  MANAGE_EXPENSES: "manageExpenses",
  CANCEL_BILLS: "cancelBills",

  MANAGE_STAFF: "manageStaff",
  MANAGE_SETTINGS: "manageSettings",
});

const ALL_ROLES = Object.freeze([
  USER_ROLES.OWNER,
  USER_ROLES.MANAGER,
  USER_ROLES.STAFF,
]);

const OWNER_ONLY = Object.freeze([
  USER_ROLES.OWNER,
]);

const OWNER_AND_MANAGER = Object.freeze([
  USER_ROLES.OWNER,
  USER_ROLES.MANAGER,
]);

const createPolicy = (roles, permission = null) =>
  Object.freeze({
    roles,
    permission,
  });

export const ACTION_POLICIES = Object.freeze({
  [ACTIONS.VIEW_PRODUCTS]:
    createPolicy(ALL_ROLES),

  [ACTIONS.CREATE_BILL]:
    createPolicy(ALL_ROLES),

  [ACTIONS.MANAGE_PRODUCTS]:
    createPolicy(
      ALL_ROLES,
      PERMISSIONS.MANAGE_PRODUCTS
    ),

  [ACTIONS.MANAGE_INVENTORY]:
    createPolicy(
      ALL_ROLES,
      PERMISSIONS.MANAGE_INVENTORY
    ),

  [ACTIONS.MANAGE_KHATA]:
    createPolicy(
      ALL_ROLES,
      PERMISSIONS.MANAGE_KHATA
    ),

  [ACTIONS.VIEW_PROFIT]:
    createPolicy(
      OWNER_AND_MANAGER,
      PERMISSIONS.VIEW_PROFIT
    ),

  [ACTIONS.MANAGE_EXPENSES]:
    createPolicy(
      ALL_ROLES,
      PERMISSIONS.MANAGE_EXPENSES
    ),

  [ACTIONS.CANCEL_BILLS]:
    createPolicy(
      ALL_ROLES,
      PERMISSIONS.CANCEL_BILLS
    ),

  [ACTIONS.MANAGE_STAFF]:
    createPolicy(OWNER_ONLY),

  [ACTIONS.MANAGE_SETTINGS]:
    createPolicy(OWNER_ONLY),
});
