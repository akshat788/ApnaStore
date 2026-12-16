
export const ROLES = Object.freeze({
  OWNER: "owner",
  MANAGER: "manager",
  STAFF: "staff",
});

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

const ALL_ROLES = Object.freeze(
  Object.values(ROLES)
);

const OWNER_ONLY = Object.freeze([
  ROLES.OWNER,
]);

const OWNER_AND_MANAGER = Object.freeze([
  ROLES.OWNER,
  ROLES.MANAGER,
]);

const createPolicy = (
  roles,
  permission = null
) =>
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

// Frontend page access policies.
// null means any active authenticated user.

export const ROUTE_POLICIES = Object.freeze({
  "/dashboard": null,
  "/billing": ACTIONS.CREATE_BILL,
  "/products": ACTIONS.VIEW_PRODUCTS,
  "/inventory": ACTIONS.MANAGE_INVENTORY,
  "/sales": null,
  "/customers": ACTIONS.MANAGE_KHATA,
  "/expenses": ACTIONS.MANAGE_EXPENSES,
  "/settings": ACTIONS.MANAGE_SETTINGS,
  "/profile": null,
  "/staff": ACTIONS.MANAGE_STAFF,
});
