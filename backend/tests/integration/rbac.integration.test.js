
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";

import app from "../../src/app.js";
import { User } from "../../src/models/index.js";

import {
  protect,
} from "../../src/middleware/authMiddleware.js";

import {
  requireAction,
} from "../../src/middleware/permissionMiddleware.js";

import {
  ACTIONS,
} from "../../src/config/permissionConfig.js";

import {
  getUserCapabilities,
  getEffectivePermissions,
} from "../../src/utils/authorization.js";

import {
  errorHandler,
} from "../../src/middleware/errorMiddleware.js";

import {
  connectTestDatabase,
  disconnectTestDatabase,
} from "../helpers/testDatabase.js";

import {
  createTestFixtures,
  cleanupTestFixtures,
} from "../helpers/testFixtures.js";

const api = request(app);

// Isolated application for testing authorization
const testApp = express();

for (const action of Object.values(ACTIONS)) {
  testApp.get(
    `/actions/${action}`,
    protect,
    requireAction(action),
    (req, res) => {
      res.status(200).json({
        success: true,
        action,
      });
    }
  );
}

testApp.get(
  "/capabilities",
  protect,
  (req, res) => {
    res.status(200).json({
      permissions: getEffectivePermissions(req.user),
      capabilities: getUserCapabilities(req.user),
    });
  }
);

testApp.use(errorHandler);

const permissionApi = request(testApp);

let fixtures;
let ownerToken;
let managerToken;
let staffToken;

const login = async (account) => {
  const response = await api
    .post("/api/auth/login")
    .send({
      username: account.username,
      password: account.password,
    });

  assert.equal(response.status, 200);

  return response.body.data.accessToken;
};

const checkAction = (token, action) => {
  return permissionApi
    .get(`/actions/${action}`)
    .set("Authorization", `Bearer ${token}`);
};

const updateStaff = (id, data) => {
  return api
    .patch(`/api/staff/${id}`)
    .set("Authorization", `Bearer ${ownerToken}`)
    .send(data);
};

before(async () => {
  await connectTestDatabase();
  await User.init();

  fixtures = await createTestFixtures();

  ownerToken = await login(fixtures.storeA.owner);
  managerToken = await login(fixtures.storeA.manager);
  staffToken = await login(fixtures.storeA.staff);
});

after(async () => {
  try {
    if (fixtures) {
      await cleanupTestFixtures(fixtures);
    }
  } finally {
    await disconnectTestDatabase();
  }
});

// Authentication protection

test("Unauthenticated business action is rejected", async () => {
  const response = await permissionApi
    .get(`/actions/${ACTIONS.CREATE_BILL}`);

  assert.equal(response.status, 401);
});

// Owner permissions

test("Owner can access every business action", async () => {
  for (const action of Object.values(ACTIONS)) {
    const response = await checkAction(
      ownerToken,
      action
    );

    assert.equal(
      response.status,
      200,
      `Owner denied action: ${action}`
    );
  }
});

// Manager permissions

test("Manager can perform default permitted actions", async () => {
  const allowedActions = [
    ACTIONS.VIEW_PRODUCTS,
    ACTIONS.CREATE_BILL,
    ACTIONS.MANAGE_PRODUCTS,
    ACTIONS.MANAGE_INVENTORY,
    ACTIONS.MANAGE_KHATA,
  ];

  for (const action of allowedActions) {
    const response = await checkAction(
      managerToken,
      action
    );

    assert.equal(response.status, 200);
  }
});

test("Manager is denied restricted actions", async () => {
  const restrictedActions = [
    ACTIONS.VIEW_PROFIT,
    ACTIONS.MANAGE_EXPENSES,
    ACTIONS.CANCEL_BILLS,
    ACTIONS.MANAGE_STAFF,
    ACTIONS.MANAGE_SETTINGS,
  ];

  for (const action of restrictedActions) {
    const response = await checkAction(
      managerToken,
      action
    );

    assert.equal(response.status, 403);
  }
});

// Staff permissions

test("Staff can view products and generate bills", async () => {
  for (const action of [
    ACTIONS.VIEW_PRODUCTS,
    ACTIONS.CREATE_BILL,
  ]) {
    const response = await checkAction(
      staffToken,
      action
    );

    assert.equal(response.status, 200);
  }
});

test("Default staff is denied restricted actions", async () => {
  const restrictedActions = Object.values(ACTIONS)
    .filter(
      (action) =>
        action !== ACTIONS.VIEW_PRODUCTS &&
        action !== ACTIONS.CREATE_BILL
    );

  for (const action of restrictedActions) {
    const response = await checkAction(
      staffToken,
      action
    );

    assert.equal(response.status, 403);
  }
});

// Dynamic permission changes

test("Granted permission takes effect without a new login", async () => {
  const response = await updateStaff(
    fixtures.storeA.staff.id,
    {
      permissions: {
        canManageProducts: true,
      },
    }
  );

  assert.equal(response.status, 200);

  const access = await checkAction(
    staffToken,
    ACTIONS.MANAGE_PRODUCTS
  );

  assert.equal(access.status, 200);
});

test("Revoked permission takes effect without a new login", async () => {
  const response = await updateStaff(
    fixtures.storeA.staff.id,
    {
      permissions: {
        canManageProducts: false,
      },
    }
  );

  assert.equal(response.status, 200);

  const access = await checkAction(
    staffToken,
    ACTIONS.MANAGE_PRODUCTS
  );

  assert.equal(access.status, 403);
});

test("Manager can receive profit permission", async () => {
  const response = await updateStaff(
    fixtures.storeA.manager.id,
    {
      permissions: {
        canViewProfit: true,
      },
    }
  );

  assert.equal(response.status, 200);

  const access = await checkAction(
    managerToken,
    ACTIONS.VIEW_PROFIT
  );

  assert.equal(access.status, 200);
});

test("Manager profit permission can be revoked immediately", async () => {
  const response = await updateStaff(
    fixtures.storeA.manager.id,
    {
      permissions: {
        canViewProfit: false,
      },
    }
  );

  assert.equal(response.status, 200);

  const access = await checkAction(
    managerToken,
    ACTIONS.VIEW_PROFIT
  );

  assert.equal(access.status, 403);
});

test("Owner cannot grant profit permission to staff", async () => {
  const response = await updateStaff(
    fixtures.storeA.staff.id,
    {
      permissions: {
        canViewProfit: true,
      },
    }
  );

  assert.equal(response.status, 400);
});

test("Incorrectly stored staff profit permission is still denied", async () => {
  const staffId = fixtures.storeA.staff.id;

  await User.updateOne(
    { _id: staffId },
    {
      $set: {
        "permissions.canViewProfit": true,
      },
    }
  );

  try {
    const access = await checkAction(
      staffToken,
      ACTIONS.VIEW_PROFIT
    );

    assert.equal(access.status, 403);
  } finally {
    await User.updateOne(
      { _id: staffId },
      {
        $set: {
          "permissions.canViewProfit": false,
        },
      }
    );
  }
});

// Dynamic role changes

test("Role downgrade removes manager privileges immediately", async () => {
  const managerId = fixtures.storeA.manager.id;

  const grant = await updateStaff(managerId, {
    permissions: {
      canViewProfit: true,
    },
  });

  assert.equal(grant.status, 200);

  const downgrade = await updateStaff(managerId, {
    role: "staff",
  });

  assert.equal(downgrade.status, 200);

  const access = await checkAction(
    managerToken,
    ACTIONS.VIEW_PROFIT
  );

  assert.equal(access.status, 403);

  const user = await User.findById(managerId);

  assert.equal(user.role, "staff");
  assert.equal(user.permissions.canViewProfit, false);
});

// Frontend capabilities

test("Effective capabilities reflect current database permissions", async () => {
  const response = await permissionApi
    .get("/capabilities")
    .set("Authorization", `Bearer ${staffToken}`);

  assert.equal(response.status, 200);

  const { permissions, capabilities } = response.body;

  assert.equal(capabilities.createBill, true);
  assert.equal(capabilities.viewProducts, true);
  assert.equal(capabilities.manageProducts, false);
  assert.equal(capabilities.manageStaff, false);
  assert.equal(capabilities.viewProfit, false);
  assert.equal(permissions.canViewProfit, false);
});

test("Owner capabilities contain all configured actions", async () => {
  const response = await permissionApi
    .get("/capabilities")
    .set("Authorization", `Bearer ${ownerToken}`);

  assert.equal(response.status, 200);

  const { capabilities } = response.body;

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

// Store isolation

test("Owner cannot change permissions of another store's staff", async () => {
  const response = await updateStaff(
    fixtures.storeB.staff.id,
    {
      permissions: {
        canManageProducts: true,
      },
    }
  );

  assert.equal(response.status, 404);

  const foreignUser = await User.findById(
    fixtures.storeB.staff.id
  );

  assert.equal(
    foreignUser.permissions.canManageProducts,
    false
  );
});

// Inactive account protection

test("Deactivated account cannot perform previously allowed actions", async () => {
  const response = await api
    .patch(
      `/api/staff/${fixtures.storeA.staff.id}/status`
    )
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({
      status: "inactive",
    });

  assert.equal(response.status, 200);

  const access = await checkAction(
    staffToken,
    ACTIONS.CREATE_BILL
  );

  assert.equal(access.status, 403);
});
