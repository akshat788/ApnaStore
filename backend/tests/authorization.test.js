
import test from "node:test";
import assert from "node:assert/strict";

import {
  authorizeRoles,
  ownerOnly,
  ownerOrManager,
} from "../src/middleware/authorizeMiddleware.js";

import {
  USER_ROLES,
} from "../src/utils/constants.js";

const runMiddleware = (middleware, user) => {
  let nextCalled = false;
  let receivedError;

  middleware(
    { user },
    {},
    (error) => {
      nextCalled = true;
      receivedError = error;
    }
  );

  assert.equal(nextCalled, true);

  return receivedError;
};

// Test 1
test("Owner can access owner-only routes", () => {
  const error = runMiddleware(ownerOnly, {
    role: USER_ROLES.OWNER,
  });

  assert.equal(error, undefined);
});

// Test 2
test("Manager cannot access owner-only routes", () => {
  const error = runMiddleware(ownerOnly, {
    role: USER_ROLES.MANAGER,
  });

  assert.equal(error.statusCode, 403);
});

// Test 3
test("Staff cannot access owner-only routes", () => {
  const error = runMiddleware(ownerOnly, {
    role: USER_ROLES.STAFF,
  });

  assert.equal(error.statusCode, 403);
});

// Test 4
test("Unauthenticated user receives 401", () => {
  const error = runMiddleware(
    ownerOnly,
    undefined
  );

  assert.equal(error.statusCode, 401);
});

// Test 5
test("Owner can access owner-manager routes", () => {
  const error = runMiddleware(ownerOrManager, {
    role: USER_ROLES.OWNER,
  });

  assert.equal(error, undefined);
});

// Test 6
test("Manager can access owner-manager routes", () => {
  const error = runMiddleware(ownerOrManager, {
    role: USER_ROLES.MANAGER,
  });

  assert.equal(error, undefined);
});

// Test 7
test("Staff cannot access owner-manager routes", () => {
  const error = runMiddleware(ownerOrManager, {
    role: USER_ROLES.STAFF,
  });

  assert.equal(error.statusCode, 403);
});

// Test 8
test("Unknown user role receives 403", () => {
  const error = runMiddleware(ownerOnly, {
    role: "administrator",
  });

  assert.equal(error.statusCode, 403);
});

// Test 9
test("Invalid role configuration is rejected", () => {
  assert.throws(
    () => authorizeRoles("invalid-role"),
    /Invalid authorization role configuration/
  );
});

// Test 10
test("Empty role configuration is rejected", () => {
  assert.throws(
    () => authorizeRoles(),
    /Invalid authorization role configuration/
  );
});
