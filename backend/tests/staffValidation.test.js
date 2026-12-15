
import test from "node:test";
import assert from "node:assert/strict";

import {
  validateCreateStaff,
  validateStaffQuery,
  validateStaffId,
  validateUpdateStaff,
} from "../src/validators/staffValidator.js";

const runMiddleware = (middleware, req) => {
  let receivedError;
  let nextCalled = false;

  middleware(req, {}, (error) => {
    nextCalled = true;
    receivedError = error;
  });

  assert.equal(nextCalled, true);

  return receivedError;
};

// ========================================
// EXISTING QUERY AND ID TESTS
// ========================================

test("Staff query uses default parameters", () => {
  const req = { query: {} };

  const error = runMiddleware(
    validateStaffQuery,
    req
  );

  assert.equal(error, undefined);

  assert.deepEqual(req.staffQuery, {
    search: "",
    role: "all",
    status: "all",
    page: 1,
    limit: 10,
  });
});

test("Staff query normalizes valid parameters", () => {
  const req = {
    query: {
      search: "  manager  ",
      role: "manager",
      status: "active",
      page: "2",
      limit: "5",
    },
  };

  const error = runMiddleware(
    validateStaffQuery,
    req
  );

  assert.equal(error, undefined);
  assert.equal(req.staffQuery.search, "manager");
  assert.equal(req.staffQuery.page, 2);
  assert.equal(req.staffQuery.limit, 5);
});

test("Owner role filter is rejected", () => {
  const error = runMiddleware(
    validateStaffQuery,
    { query: { role: "owner" } }
  );

  assert.equal(error.statusCode, 400);
});

test("Invalid status filter is rejected", () => {
  const error = runMiddleware(
    validateStaffQuery,
    { query: { status: "unknown" } }
  );

  assert.equal(error.statusCode, 400);
});

test("Page zero is rejected", () => {
  const error = runMiddleware(
    validateStaffQuery,
    { query: { page: "0" } }
  );

  assert.equal(error.statusCode, 400);
});

test("Fractional page is rejected", () => {
  const error = runMiddleware(
    validateStaffQuery,
    { query: { page: "1.5" } }
  );

  assert.equal(error.statusCode, 400);
});

test("Excessive page limit is rejected", () => {
  const error = runMiddleware(
    validateStaffQuery,
    { query: { limit: "101" } }
  );

  assert.equal(error.statusCode, 400);
});

test("Object-based search query is rejected", () => {
  const error = runMiddleware(
    validateStaffQuery,
    {
      query: {
        search: { $ne: "" },
      },
    }
  );

  assert.equal(error.statusCode, 400);
});

test("Valid staff ObjectId is accepted", () => {
  const error = runMiddleware(
    validateStaffId,
    {
      params: {
        id: "507f1f77bcf86cd799439011",
      },
    }
  );

  assert.equal(error, undefined);
});

test("Invalid staff ObjectId is rejected", () => {
  const error = runMiddleware(
    validateStaffId,
    {
      params: {
        id: "invalid-id",
      },
    }
  );

  assert.equal(error.statusCode, 400);
});

// ========================================
// NEW STAFF UPDATE TESTS
// ========================================

test("Partial name update is accepted", () => {
  const req = {
    body: { name: "  Updated Staff  " },
  };

  const error = runMiddleware(
    validateUpdateStaff,
    req
  );

  assert.equal(error, undefined);
  assert.deepEqual(req.body, {
    name: "Updated Staff",
  });
});

test("Username is normalized during update", () => {
  const req = {
    body: { username: "  STAFF_NEW  " },
  };

  const error = runMiddleware(
    validateUpdateStaff,
    req
  );

  assert.equal(error, undefined);
  assert.equal(req.body.username, "staff_new");
});

test("Partial permission update is accepted", () => {
  const req = {
    body: {
      permissions: {
        canManageInventory: true,
      },
    },
  };

  const error = runMiddleware(
    validateUpdateStaff,
    req
  );

  assert.equal(error, undefined);

  assert.deepEqual(req.body.permissions, {
    canManageInventory: true,
  });
});

test("Promotion to manager is accepted", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    { body: { role: "manager" } }
  );

  assert.equal(error, undefined);
});

test("Demotion to staff is accepted", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    { body: { role: "staff" } }
  );

  assert.equal(error, undefined);
});

test("Promotion to owner is rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    { body: { role: "owner" } }
  );

  assert.equal(error.statusCode, 400);
});

test("Explicit staff profit access is rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    {
      body: {
        role: "staff",
        permissions: {
          canViewProfit: true,
        },
      },
    }
  );

  assert.equal(error.statusCode, 400);
});

test("Unknown permissions are rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    {
      body: {
        permissions: {
          canManageUsers: true,
        },
      },
    }
  );

  assert.equal(error.statusCode, 400);
});

test("Non-boolean permissions are rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    {
      body: {
        permissions: {
          canManageKhata: "true",
        },
      },
    }
  );

  assert.equal(error.statusCode, 400);
});

test("Password update is rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    {
      body: {
        password: "ExamplePassword123",
      },
    }
  );

  assert.equal(error.statusCode, 400);
});

test("Status update is rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    {
      body: { status: "inactive" },
    }
  );

  assert.equal(error.statusCode, 400);
});

test("Store ID update is rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    {
      body: {
        storeId: "507f1f77bcf86cd799439011",
      },
    }
  );

  assert.equal(error.statusCode, 400);
});

test("Empty update body is rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    { body: {} }
  );

  assert.equal(error.statusCode, 400);
});

test("Invalid language update is rejected", () => {
  const error = runMiddleware(
    validateUpdateStaff,
    {
      body: { preferredLanguage: "fr" },
    }
  );

  assert.equal(error.statusCode, 400);
});

// Regression test for refactored creation validator
test("Valid staff creation remains supported", () => {
  const req = {
    body: {
      name: "  Test Employee  ",
      username: "  EMPLOYEE_TEST  ",
      password: "ExamplePassword123",
      role: "staff",
    },
  };

  const error = runMiddleware(
    validateCreateStaff,
    req
  );

  assert.equal(error, undefined);
  assert.equal(req.body.name, "Test Employee");
  assert.equal(req.body.username, "employee_test");
  assert.equal(req.body.preferredLanguage, "en");
  assert.deepEqual(req.body.permissions, {});
});
