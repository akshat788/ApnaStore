
import test from "node:test";
import assert from "node:assert/strict";

import {
  PERMISSIONS,
  ACTIONS,
  ACTION_POLICIES,
} from "../src/config/permissionConfig.js";

import {
  hasPermission,
  canPerformAction,
  requirePermission,
  requireAction,
} from "../src/middleware/permissionMiddleware.js";

import {
  getDefaultPermissions,
} from "../src/utils/permissions.js";

const createUser = (
  role,
  permissions = getDefaultPermissions(role),
  status = "active"
) => ({
  role,
  permissions,
  status,
});

const owner = createUser("owner");
const manager = createUser("manager");
const staff = createUser("staff");

const executeMiddleware = (middleware, user) => {
  let called = false;
  let error;

  middleware(
    { user },
    {},
    (err) => {
      called = true;
      error = err;
    }
  );

  assert.equal(called, true);

  return error;
};

test("Permission configuration matches existing permission keys", () => {
  assert.deepEqual(
    Object.values(PERMISSIONS).sort(),
    Object.keys(getDefaultPermissions("owner")).sort()
  );
});

test("Every action has a valid policy", () => {
  for (const action of Object.values(ACTIONS)) {
    assert.ok(Object.hasOwn(ACTION_POLICIES, action));
  }
});

test("Owner has every recognized permission", () => {
  for (const permission of Object.values(PERMISSIONS)) {
    assert.equal(
      hasPermission(owner, permission),
      true
    );
  }
});

test("Owner can perform every configured action", () => {
  for (const action of Object.values(ACTIONS)) {
    assert.equal(
      canPerformAction(owner, action),
      true
    );
  }
});

test("Owner permissions cannot be accidentally restricted", () => {
  const restrictedOwner = createUser("owner", {});

  assert.equal(
    hasPermission(
      restrictedOwner,
      PERMISSIONS.MANAGE_PRODUCTS
    ),
    true
  );
});

test("Manager can manage products by default", () => {
  assert.equal(
    hasPermission(
      manager,
      PERMISSIONS.MANAGE_PRODUCTS
    ),
    true
  );
});

test("Manager cannot view profit by default", () => {
  assert.equal(
    hasPermission(manager, PERMISSIONS.VIEW_PROFIT),
    false
  );
});

test("Manager can view profit when explicitly granted", () => {
  const permittedManager = createUser("manager", {
    canViewProfit: true,
  });

  assert.equal(
    canPerformAction(
      permittedManager,
      ACTIONS.VIEW_PROFIT
    ),
    true
  );
});

test("Staff has no configurable permissions by default", () => {
  for (const permission of Object.values(PERMISSIONS)) {
    assert.equal(
      hasPermission(staff, permission),
      false
    );
  }
});

test("Staff can receive product management permission", () => {
  const permittedStaff = createUser("staff", {
    canManageProducts: true,
  });

  assert.equal(
    canPerformAction(
      permittedStaff,
      ACTIONS.MANAGE_PRODUCTS
    ),
    true
  );
});

test("Staff cannot view profit even if permission is incorrectly granted", () => {
  const permittedStaff = createUser("staff", {
    canViewProfit: true,
  });

  assert.equal(
    hasPermission(
      permittedStaff,
      PERMISSIONS.VIEW_PROFIT
    ),
    false
  );

  assert.equal(
    canPerformAction(
      permittedStaff,
      ACTIONS.VIEW_PROFIT
    ),
    false
  );
});

test("All active roles can view products", () => {
  for (const user of [owner, manager, staff]) {
    assert.equal(
      canPerformAction(user, ACTIONS.VIEW_PRODUCTS),
      true
    );
  }
});

test("All active roles can generate bills", () => {
  for (const user of [owner, manager, staff]) {
    assert.equal(
      canPerformAction(user, ACTIONS.CREATE_BILL),
      true
    );
  }
});

test("Manager cannot manage staff accounts", () => {
  assert.equal(
    canPerformAction(manager, ACTIONS.MANAGE_STAFF),
    false
  );
});

test("Staff cannot manage store settings", () => {
  assert.equal(
    canPerformAction(staff, ACTIONS.MANAGE_SETTINGS),
    false
  );
});

test("Inactive owner cannot perform protected actions", () => {
  const inactiveOwner = createUser(
    "owner",
    {},
    "inactive"
  );

  assert.equal(
    canPerformAction(
      inactiveOwner,
      ACTIONS.CREATE_BILL
    ),
    false
  );
});

test("Unknown role is denied", () => {
  const unknownUser = createUser("unknown", {
    canManageProducts: true,
  });

  assert.equal(
    canPerformAction(
      unknownUser,
      ACTIONS.VIEW_PRODUCTS
    ),
    false
  );
});

test("Missing user is denied", () => {
  assert.equal(
    canPerformAction(null, ACTIONS.CREATE_BILL),
    false
  );
});

test("Unknown permission is denied even for owner", () => {
  assert.equal(
    hasPermission(owner, "unknownPermission"),
    false
  );
});

test("Unknown action is denied even for owner", () => {
  assert.equal(
    canPerformAction(owner, "unknownAction"),
    false
  );
});

test("Inherited object properties are not valid actions", () => {
  assert.equal(
    canPerformAction(owner, "toString"),
    false
  );
});

test("Non-boolean permission values are denied", () => {
  const invalidStaff = createUser("staff", {
    canManageProducts: "true",
  });

  assert.equal(
    hasPermission(
      invalidStaff,
      PERMISSIONS.MANAGE_PRODUCTS
    ),
    false
  );
});

test("Invalid permission middleware configuration throws", () => {
  assert.throws(() =>
    requirePermission("invalidPermission")
  );
});

test("Invalid action middleware configuration throws", () => {
  assert.throws(() =>
    requireAction("invalidAction")
  );
});

test("Permission middleware rejects unauthenticated requests", () => {
  const error = executeMiddleware(
    requirePermission(PERMISSIONS.MANAGE_PRODUCTS),
    undefined
  );

  assert.equal(error.statusCode, 401);
});

test("Permission middleware rejects unauthorized staff", () => {
  const error = executeMiddleware(
    requirePermission(PERMISSIONS.MANAGE_PRODUCTS),
    staff
  );

  assert.equal(error.statusCode, 403);
});

test("Permission middleware allows authorized manager", () => {
  const error = executeMiddleware(
    requirePermission(PERMISSIONS.MANAGE_PRODUCTS),
    manager
  );

  assert.equal(error, undefined);
});

test("Action middleware rejects unauthorized manager", () => {
  const error = executeMiddleware(
    requireAction(ACTIONS.MANAGE_STAFF),
    manager
  );

  assert.equal(error.statusCode, 403);
});

test("Action middleware allows owner-only action for owner", () => {
  const error = executeMiddleware(
    requireAction(ACTIONS.MANAGE_SETTINGS),
    owner
  );

  assert.equal(error, undefined);
});

test("Action middleware allows staff to generate bills", () => {
  const error = executeMiddleware(
    requireAction(ACTIONS.CREATE_BILL),
    staff
  );

  assert.equal(error, undefined);
});

test("Action middleware rejects inactive accounts", () => {
  const error = executeMiddleware(
    requireAction(ACTIONS.CREATE_BILL),
    createUser("staff", {}, "inactive")
  );

  assert.equal(error.statusCode, 403);
});
