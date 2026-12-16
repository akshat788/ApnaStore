
import test from "node:test";
import assert from "node:assert/strict";

import {
  ACTIONS,
  PERMISSIONS,
} from "../src/config/permissionConfig.js";

import {
  hasPermission,
  canPerformAction,
  canAccessRoute,
  getUserCapabilities,
  getEffectivePermissions,
  filterNavigationItems,
} from "../src/utils/permissions.js";

const owner = {
  role: "owner",
  status: "active",
  permissions: {},
};

const manager = {
  role: "manager",
  status: "active",
  permissions: {
    canManageProducts: true,
    canManageInventory: true,
    canManageKhata: true,
    canViewProfit: false,
    canManageExpenses: false,
    canCancelBills: false,
  },
};

const staff = {
  role: "staff",
  status: "active",
  permissions: {},
};

const allPermissions = Object.fromEntries(
  Object.values(PERMISSIONS).map(
    (permission) => [permission, true]
  )
);

test("Owner can perform all known actions", () => {
  for (const action of Object.values(ACTIONS)) {
    assert.equal(
      canPerformAction(owner, action),
      true
    );
  }
});

test("Owner has all known permissions", () => {
  for (const permission of Object.values(PERMISSIONS)) {
    assert.equal(
      hasPermission(owner, permission),
      true
    );
  }
});

test("Unknown permissions are denied", () => {
  assert.equal(
    hasPermission(owner, "unknown"),
    false
  );
});

test("Unknown actions are denied", () => {
  assert.equal(
    canPerformAction(owner, "unknown"),
    false
  );
});

test("Prototype actions are denied", () => {
  for (const action of [
    "__proto__",
    "constructor",
    "toString",
  ]) {
    assert.equal(
      canPerformAction(owner, action),
      false
    );
  }
});

test("Unauthenticated user cannot perform actions", () => {
  assert.equal(
    canPerformAction(null, ACTIONS.CREATE_BILL),
    false
  );
});

test("Inactive owner is denied", () => {
  assert.equal(
    canPerformAction(
      { ...owner, status: "inactive" },
      ACTIONS.MANAGE_SETTINGS
    ),
    false
  );
});

test("Unknown role is denied", () => {
  assert.equal(
    canPerformAction(
      { ...owner, role: "admin" },
      ACTIONS.CREATE_BILL
    ),
    false
  );
});

test("All active roles can create bills", () => {
  for (const user of [owner, manager, staff]) {
    assert.equal(
      canPerformAction(user, ACTIONS.CREATE_BILL),
      true
    );
  }
});

test("All active roles can view products", () => {
  for (const user of [owner, manager, staff]) {
    assert.equal(
      canPerformAction(user, ACTIONS.VIEW_PRODUCTS),
      true
    );
  }
});

test("Manager can manage assigned modules", () => {
  for (const action of [
    ACTIONS.MANAGE_PRODUCTS,
    ACTIONS.MANAGE_INVENTORY,
    ACTIONS.MANAGE_KHATA,
  ]) {
    assert.equal(
      canPerformAction(manager, action),
      true
    );
  }
});

test("Manager cannot manage expenses without permission", () => {
  assert.equal(
    canPerformAction(
      manager,
      ACTIONS.MANAGE_EXPENSES
    ),
    false
  );
});

test("Manager cannot view profit by default", () => {
  assert.equal(
    canPerformAction(manager, ACTIONS.VIEW_PROFIT),
    false
  );
});

test("Manager can view profit when granted", () => {
  assert.equal(
    canPerformAction(
      {
        ...manager,
        permissions: {
          ...manager.permissions,
          canViewProfit: true,
        },
      },
      ACTIONS.VIEW_PROFIT
    ),
    true
  );
});

test("Staff cannot view profit even if granted", () => {
  assert.equal(
    canPerformAction(
      {
        ...staff,
        permissions: allPermissions,
      },
      ACTIONS.VIEW_PROFIT
    ),
    false
  );
});

test("Staff cannot manage products by default", () => {
  assert.equal(
    canPerformAction(staff, ACTIONS.MANAGE_PRODUCTS),
    false
  );
});

test("Staff can manage products when granted", () => {
  assert.equal(
    canPerformAction(
      {
        ...staff,
        permissions: {
          canManageProducts: true,
        },
      },
      ACTIONS.MANAGE_PRODUCTS
    ),
    true
  );
});

test("Non-owners cannot manage staff", () => {
  for (const user of [manager, staff]) {
    assert.equal(
      canPerformAction(
        {
          ...user,
          permissions: allPermissions,
        },
        ACTIONS.MANAGE_STAFF
      ),
      false
    );
  }
});

test("Non-owners cannot manage store settings", () => {
  for (const user of [manager, staff]) {
    assert.equal(
      canPerformAction(
        {
          ...user,
          permissions: allPermissions,
        },
        ACTIONS.MANAGE_SETTINGS
      ),
      false
    );
  }
});

test("Permission values must be boolean true", () => {
  for (const value of ["true", 1, {}, null]) {
    assert.equal(
      hasPermission(
        {
          ...staff,
          permissions: {
            canManageProducts: value,
          },
        },
        PERMISSIONS.MANAGE_PRODUCTS
      ),
      false
    );
  }
});

test("Staff can access billing and product pages", () => {
  assert.equal(
    canAccessRoute(staff, "/billing"),
    true
  );

  assert.equal(
    canAccessRoute(staff, "/products"),
    true
  );
});

test("Staff cannot access restricted pages", () => {
  for (const path of [
    "/inventory",
    "/customers",
    "/expenses",
    "/settings",
    "/staff",
  ]) {
    assert.equal(
      canAccessRoute(staff, path),
      false
    );
  }
});

test("Nested restricted routes are denied", () => {
  assert.equal(
    canAccessRoute(staff, "/settings/general"),
    false
  );
});

test("Query strings do not bypass restrictions", () => {
  assert.equal(
    canAccessRoute(staff, "/settings?tab=general"),
    false
  );
});

test("All active users can access personal profile", () => {
  for (const user of [owner, manager, staff]) {
    assert.equal(
      canAccessRoute(user, "/profile"),
      true
    );
  }
});

test("Unknown routes are denied", () => {
  assert.equal(
    canAccessRoute(owner, "/unknown"),
    false
  );
});

test("Navigation is filtered for staff", () => {
  const items = [
    { id: "dashboard", path: "/dashboard" },
    { id: "billing", path: "/billing" },
    { id: "inventory", path: "/inventory" },
    { id: "settings", path: "/settings" },
    { id: "more", path: null },
  ];

  const result = filterNavigationItems(
    items,
    staff
  );

  assert.deepEqual(
    result.map((item) => item.id),
    ["dashboard", "billing", "more"]
  );
});

test("Unauthenticated navigation is empty", () => {
  assert.deepEqual(
    filterNavigationItems(
      [{ id: "more", path: null }],
      null
    ),
    []
  );
});

test("Capabilities include every known action", () => {
  const result = getUserCapabilities(owner);

  assert.equal(
    Object.keys(result).length,
    Object.values(ACTIONS).length
  );

  assert.ok(
    Object.values(result).every(Boolean)
  );
});

test("Effective permissions exclude staff profit access", () => {
  const result = getEffectivePermissions({
    ...staff,
    permissions: allPermissions,
  });

  assert.equal(result.canViewProfit, false);
  assert.equal(result.canManageProducts, true);
});

test("Revoked permission removes route access", () => {
  assert.equal(
    canAccessRoute(manager, "/inventory"),
    true
  );

  const updatedManager = {
    ...manager,
    permissions: {
      ...manager.permissions,
      canManageInventory: false,
    },
  };

  assert.equal(
    canAccessRoute(updatedManager, "/inventory"),
    false
  );
});
