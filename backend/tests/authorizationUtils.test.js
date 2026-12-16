
import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import {
  ACTIONS,
  PERMISSIONS,
} from "../src/config/permissionConfig.js";

import {
  getDefaultPermissions,
} from "../src/utils/permissions.js";

import {
  assertAuthenticatedUser,
  assertActionAllowed,
  assertPermissionAllowed,
  buildStoreFilter,
  assertStoreOwnership,
  getEffectivePermissions,
  getUserCapabilities,
  canViewProfit,
} from "../src/utils/authorization.js";

const storeId = new mongoose.Types.ObjectId();
const foreignStoreId = new mongoose.Types.ObjectId();

const createUser = (
  role,
  permissions = getDefaultPermissions(role),
  status = "active"
) => ({
  _id: new mongoose.Types.ObjectId(),
  storeId,
  role,
  status,
  permissions,
});

const owner = createUser("owner");
const manager = createUser("manager");
const staff = createUser("staff");

const expectError = (callback, statusCode) => {
  assert.throws(
    callback,
    (error) => error.statusCode === statusCode
  );
};

// Authentication context

test("Valid authenticated user is accepted", () => {
  assert.equal(
    assertAuthenticatedUser(owner),
    owner
  );
});

test("Missing authenticated user is rejected", () => {
  expectError(
    () => assertAuthenticatedUser(null),
    401
  );
});

test("Invalid user identifier is rejected", () => {
  expectError(
    () => assertAuthenticatedUser({
      ...owner,
      _id: "invalid",
    }),
    401
  );
});

test("Invalid store identifier is rejected", () => {
  expectError(
    () => assertAuthenticatedUser({
      ...owner,
      storeId: "invalid",
    }),
    401
  );
});

test("Inactive account is rejected", () => {
  expectError(
    () => assertAuthenticatedUser(
      createUser("owner", {}, "inactive")
    ),
    403
  );
});

test("Unknown account role is rejected", () => {
  expectError(
    () => assertAuthenticatedUser({
      ...owner,
      role: "unknown",
    }),
    403
  );
});

// Service-level authorization

test("Owner can perform staff management action", () => {
  assert.equal(
    assertActionAllowed(
      owner,
      ACTIONS.MANAGE_STAFF
    ),
    true
  );
});

test("Manager cannot perform staff management action", () => {
  expectError(
    () => assertActionAllowed(
      manager,
      ACTIONS.MANAGE_STAFF
    ),
    403
  );
});

test("Staff can generate bills", () => {
  assert.equal(
    assertActionAllowed(
      staff,
      ACTIONS.CREATE_BILL
    ),
    true
  );
});

test("Staff cannot manage products without permission", () => {
  expectError(
    () => assertPermissionAllowed(
      staff,
      PERMISSIONS.MANAGE_PRODUCTS
    ),
    403
  );
});

test("Granted staff permission is respected", () => {
  const permittedStaff = createUser("staff", {
    canManageProducts: true,
  });

  assert.equal(
    assertPermissionAllowed(
      permittedStaff,
      PERMISSIONS.MANAGE_PRODUCTS
    ),
    true
  );
});

test("Unknown business action is denied", () => {
  expectError(
    () => assertActionAllowed(
      owner,
      "unknownAction"
    ),
    403
  );
});

// Store isolation

test("Store filter contains authenticated store ID", () => {
  const filter = buildStoreFilter(owner);

  assert.deepEqual(filter, {
    storeId,
  });
});

test("Store filter preserves additional conditions", () => {
  const filter = buildStoreFilter(owner, {
    isActive: true,
    categoryId: "example",
  });

  assert.deepEqual(filter, {
    isActive: true,
    categoryId: "example",
    storeId,
  });
});

test("Store filter cannot be overridden", () => {
  expectError(
    () => buildStoreFilter(owner, {
      storeId: foreignStoreId,
    }),
    400
  );
});

test("Invalid additional filters are rejected", () => {
  expectError(
    () => buildStoreFilter(owner, null),
    400
  );

  expectError(
    () => buildStoreFilter(owner, []),
    400
  );
});

test("Unauthenticated store filter is rejected", () => {
  expectError(
    () => buildStoreFilter(null),
    401
  );
});

test("Resource from same store is accepted", () => {
  assert.equal(
    assertStoreOwnership(owner, {
      storeId,
    }),
    true
  );
});

test("String store ID is accepted for same store", () => {
  assert.equal(
    assertStoreOwnership(owner, {
      storeId: storeId.toString(),
    }),
    true
  );
});

test("Resource from another store is rejected", () => {
  expectError(
    () => assertStoreOwnership(owner, {
      storeId: foreignStoreId,
    }),
    404
  );
});

test("Missing resource returns not found", () => {
  expectError(
    () => assertStoreOwnership(owner, null),
    404
  );
});

test("Resource without store ID is rejected", () => {
  expectError(
    () => assertStoreOwnership(owner, {}),
    404
  );
});

// Effective permissions and capabilities

test("Owner has every effective permission", () => {
  const permissions = getEffectivePermissions(owner);

  assert.equal(
    Object.keys(permissions).length,
    Object.values(PERMISSIONS).length
  );

  assert.ok(
    Object.values(permissions).every(
      (value) => value === true
    )
  );
});

test("Staff profit permission is always false", () => {
  const permissions = getEffectivePermissions(
    createUser("staff", {
      canViewProfit: true,
    })
  );

  assert.equal(
    permissions.canViewProfit,
    false
  );
});

test("Owner has every configured capability", () => {
  const capabilities = getUserCapabilities(owner);

  assert.equal(
    Object.keys(capabilities).length,
    Object.values(ACTIONS).length
  );

  assert.ok(
    Object.values(capabilities).every(
      (value) => value === true
    )
  );
});

test("Default manager capabilities are correct", () => {
  const capabilities = getUserCapabilities(manager);

  assert.equal(capabilities.manageProducts, true);
  assert.equal(capabilities.manageInventory, true);
  assert.equal(capabilities.manageKhata, true);
  assert.equal(capabilities.viewProfit, false);
  assert.equal(capabilities.manageStaff, false);
  assert.equal(capabilities.manageSettings, false);
});

test("Default staff capabilities are correct", () => {
  const capabilities = getUserCapabilities(staff);

  assert.equal(capabilities.viewProducts, true);
  assert.equal(capabilities.createBill, true);
  assert.equal(capabilities.manageProducts, false);
  assert.equal(capabilities.manageStaff, false);
  assert.equal(capabilities.viewProfit, false);
});

test("Inactive user cannot retrieve capabilities", () => {
  expectError(
    () => getUserCapabilities(
      createUser("staff", {}, "inactive")
    ),
    403
  );
});

// Financial privacy

test("Owner can view profit", () => {
  assert.equal(canViewProfit(owner), true);
});

test("Manager cannot view profit by default", () => {
  assert.equal(canViewProfit(manager), false);
});

test("Manager can view profit when granted", () => {
  const permittedManager = createUser("manager", {
    canViewProfit: true,
  });

  assert.equal(
    canViewProfit(permittedManager),
    true
  );
});

test("Staff cannot view profit even when granted", () => {
  const permittedStaff = createUser("staff", {
    canViewProfit: true,
  });

  assert.equal(
    canViewProfit(permittedStaff),
    false
  );
});

test("Missing user cannot view profit", () => {
  assert.equal(canViewProfit(null), false);
});
