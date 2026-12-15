
import test from "node:test";
import assert from "node:assert/strict";

import {
  getDefaultPermissions,
  resolvePermissions,
  PERMISSION_KEYS,
} from "../src/utils/permissions.js";

import {
  USER_ROLES,
} from "../src/utils/constants.js";

test("Owner has all permissions", () => {
  const permissions = getDefaultPermissions(
    USER_ROLES.OWNER
  );

  assert.equal(
    Object.values(permissions).every(Boolean),
    true
  );
});

test("Manager receives default management permissions", () => {
  const permissions = getDefaultPermissions(
    USER_ROLES.MANAGER
  );

  assert.equal(permissions.canManageProducts, true);
  assert.equal(permissions.canManageInventory, true);
  assert.equal(permissions.canManageKhata, true);
  assert.equal(permissions.canViewProfit, false);
  assert.equal(permissions.canManageExpenses, false);
  assert.equal(permissions.canCancelBills, false);
});

test("Staff has no additional permissions by default", () => {
  const permissions = getDefaultPermissions(
    USER_ROLES.STAFF
  );

  assert.equal(
    Object.values(permissions).every(
      (value) => value === false
    ),
    true
  );
});

test("Staff can receive custom permissions", () => {
  const permissions = resolvePermissions(
    USER_ROLES.STAFF,
    {
      canManageInventory: true,
      canManageKhata: true,
    }
  );

  assert.equal(permissions.canManageInventory, true);
  assert.equal(permissions.canManageKhata, true);
  assert.equal(permissions.canManageProducts, false);
});

test("Staff cannot receive profit permission", () => {
  const permissions = resolvePermissions(
    USER_ROLES.STAFF,
    { canViewProfit: true }
  );

  assert.equal(permissions.canViewProfit, false);
});

test("Manager can receive profit permission", () => {
  const permissions = resolvePermissions(
    USER_ROLES.MANAGER,
    { canViewProfit: true }
  );

  assert.equal(permissions.canViewProfit, true);
});

test("Owner permissions cannot be removed", () => {
  const permissions = resolvePermissions(
    USER_ROLES.OWNER,
    { canManageProducts: false }
  );

  assert.equal(permissions.canManageProducts, true);
});

test("Unknown permissions are ignored", () => {
  const permissions = resolvePermissions(
    USER_ROLES.STAFF,
    { canManageUsers: true }
  );

  assert.equal(
    Object.hasOwn(permissions, "canManageUsers"),
    false
  );
});

test("Non-boolean permissions are ignored", () => {
  const permissions = resolvePermissions(
    USER_ROLES.STAFF,
    { canManageInventory: "true" }
  );

  assert.equal(permissions.canManageInventory, false);
});

test("Permission utility contains exactly six permissions", () => {
  assert.equal(PERMISSION_KEYS.length, 6);
});
