
import test, {
  before,
  after,
} from "node:test";

import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../../src/app.js";

import {
  User,
} from "../../src/models/index.js";

import {
  connectTestDatabase,
  disconnectTestDatabase,
} from "../helpers/testDatabase.js";

import {
  createTestFixtures,
  cleanupTestFixtures,
} from "../helpers/testFixtures.js";

let fixtures;
let ownerToken;
let managerToken;
let staffToken;

let createdStaffId;
let createdStaffToken;
let freshStaffToken;

let staffUsername;

const initialPassword =
  randomBytes(24).toString("hex");

const newPassword =
  randomBytes(24).toString("hex");

const api = request(app);

// Login helper
const login = async (username, password) => {
  return api
    .post("/api/auth/login")
    .send({
      username,
      password,
    });
};

// Authorization helper
const bearer = (token) => `Bearer ${token}`;

// Verify sensitive fields are not exposed
const assertSafeUser = (user) => {
  assert.ok(user);
  assert.equal(
    Object.hasOwn(user, "password"),
    false
  );
  assert.equal(
    Object.hasOwn(user, "tokenVersion"),
    false
  );
};

// Prepare isolated database and accounts
before(async () => {
  await connectTestDatabase();

  await User.init();

  fixtures = await createTestFixtures();

  staffUsername =
    `new_staff_${fixtures.runId}`;

  const ownerLogin = await login(
    fixtures.storeA.owner.username,
    fixtures.storeA.owner.password
  );

  assert.equal(ownerLogin.status, 200);

  ownerToken =
    ownerLogin.body.data.accessToken;

  const managerLogin = await login(
    fixtures.storeA.manager.username,
    fixtures.storeA.manager.password
  );

  assert.equal(managerLogin.status, 200);

  managerToken =
    managerLogin.body.data.accessToken;

  const staffLogin = await login(
    fixtures.storeA.staff.username,
    fixtures.storeA.staff.password
  );

  assert.equal(staffLogin.status, 200);

  staffToken =
    staffLogin.body.data.accessToken;

  console.log("Integration test setup complete");
});

// Always clean up temporary test records
after(async () => {
  try {
    if (fixtures) {
      await cleanupTestFixtures(fixtures);
    }
  } finally {
    await disconnectTestDatabase();
  }
});

test("Complete staff account lifecycle", async (t) => {

  await t.test("01 - Owner authentication works", async () => {
    const response = await api
      .get("/api/auth/me")
      .set("Authorization", bearer(ownerToken));

    assert.equal(response.status, 200);
    assert.equal(response.body.data.user.role, "owner");
    assertSafeUser(response.body.data.user);
  });

  await t.test("02 - Owner can create staff account", async () => {
    const response = await api
      .post("/api/staff")
      .set("Authorization", bearer(ownerToken))
      .send({
        name: "Integration Employee",
        username: staffUsername,
        password: initialPassword,
        role: "staff",
        preferredLanguage: "en",
      });

    assert.equal(response.status, 201);

    const staff = response.body.data;

    assert.equal(staff.username, staffUsername);
    assert.equal(staff.role, "staff");
    assert.equal(staff.status, "active");

    assertSafeUser(staff);

    createdStaffId = staff._id;

    assert.ok(createdStaffId);
  });

  await t.test("03 - Password is securely hashed", async () => {
    const staff = await User.findById(
      createdStaffId
    ).select("+password");

    assert.ok(staff);
    assert.notEqual(staff.password, initialPassword);

    assert.equal(
      await bcrypt.compare(
        initialPassword,
        staff.password
      ),
      true
    );
  });

  await t.test("04 - Duplicate username is rejected", async () => {
    const response = await api
      .post("/api/staff")
      .set("Authorization", bearer(ownerToken))
      .send({
        name: "Duplicate Employee",
        username: staffUsername,
        password: initialPassword,
        role: "staff",
      });

    assert.equal(response.status, 409);
  });

  await t.test("05 - Owner can retrieve staff list", async () => {
    const response = await api
      .get("/api/staff")
      .set("Authorization", bearer(ownerToken));

    assert.equal(response.status, 200);

    const staff = response.body.data.staff;

    assert.ok(Array.isArray(staff));

    assert.ok(
      staff.some(
        (user) => user._id === createdStaffId
      )
    );

    staff.forEach(assertSafeUser);
  });

  await t.test("06 - Owner can search staff", async () => {
    const response = await api
      .get("/api/staff")
      .query({ search: staffUsername })
      .set("Authorization", bearer(ownerToken));

    assert.equal(response.status, 200);

    assert.equal(
      response.body.data.staff.length,
      1
    );

    assert.equal(
      response.body.data.staff[0]._id,
      createdStaffId
    );
  });

  await t.test("07 - Owner can retrieve individual staff", async () => {
    const response = await api
      .get(`/api/staff/${createdStaffId}`)
      .set("Authorization", bearer(ownerToken));

    assert.equal(response.status, 200);
    assert.equal(response.body.data._id, createdStaffId);

    assertSafeUser(response.body.data);
  });

  await t.test("08 - Owner can update staff details", async () => {
    const response = await api
      .patch(`/api/staff/${createdStaffId}`)
      .set("Authorization", bearer(ownerToken))
      .send({
        name: "Updated Integration Employee",
        preferredLanguage: "hi",
      });

    assert.equal(response.status, 200);

    assert.equal(
      response.body.data.name,
      "Updated Integration Employee"
    );

    assert.equal(
      response.body.data.preferredLanguage,
      "hi"
    );
  });

  await t.test("09 - Owner can update staff permissions", async () => {
    const response = await api
      .patch(`/api/staff/${createdStaffId}`)
      .set("Authorization", bearer(ownerToken))
      .send({
        permissions: {
          canManageInventory: true,
          canManageKhata: true,
        },
      });

    assert.equal(response.status, 200);

    assert.equal(
      response.body.data.permissions.canManageInventory,
      true
    );

    assert.equal(
      response.body.data.permissions.canManageKhata,
      true
    );

    assert.equal(
      response.body.data.permissions.canViewProfit,
      false
    );
  });

  await t.test("10 - Staff cannot receive profit permission", async () => {
    const response = await api
      .patch(`/api/staff/${createdStaffId}`)
      .set("Authorization", bearer(ownerToken))
      .send({
        permissions: {
          canViewProfit: true,
        },
      });

    assert.equal(response.status, 400);
  });

  await t.test("11 - New staff can log in", async () => {
    const response = await login(
      staffUsername,
      initialPassword
    );

    assert.equal(response.status, 200);

    createdStaffToken =
      response.body.data.accessToken;

    assert.ok(createdStaffToken);
  });

  await t.test("12 - Owner can deactivate staff", async () => {
    const response = await api
      .patch(`/api/staff/${createdStaffId}/status`)
      .set("Authorization", bearer(ownerToken))
      .send({
        status: "inactive",
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.status, "inactive");
  });

  await t.test("13 - Inactive staff cannot log in", async () => {
    const response = await login(
      staffUsername,
      initialPassword
    );

    assert.equal(response.status, 403);
  });

  await t.test("14 - Inactive staff token is blocked", async () => {
    const response = await api
      .get("/api/auth/me")
      .set(
        "Authorization",
        bearer(createdStaffToken)
      );

    assert.equal(response.status, 403);
  });

  await t.test("15 - Repeated deactivation is idempotent", async () => {
    const beforeUpdate = await User.findById(
      createdStaffId
    ).select("tokenVersion");

    const response = await api
      .patch(`/api/staff/${createdStaffId}/status`)
      .set("Authorization", bearer(ownerToken))
      .send({
        status: "inactive",
      });

    assert.equal(response.status, 200);

    const afterUpdate = await User.findById(
      createdStaffId
    ).select("tokenVersion");

    assert.equal(
      afterUpdate.tokenVersion,
      beforeUpdate.tokenVersion
    );
  });

  await t.test("16 - Owner can reactivate staff", async () => {
    const response = await api
      .patch(`/api/staff/${createdStaffId}/status`)
      .set("Authorization", bearer(ownerToken))
      .send({
        status: "active",
      });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.status, "active");
  });

  await t.test("17 - Old JWT remains invalid after reactivation", async () => {
    const response = await api
      .get("/api/auth/me")
      .set(
        "Authorization",
        bearer(createdStaffToken)
      );

    assert.equal(response.status, 401);
  });

  await t.test("18 - Reactivated staff can log in again", async () => {
    const response = await login(
      staffUsername,
      initialPassword
    );

    assert.equal(response.status, 200);

    freshStaffToken =
      response.body.data.accessToken;

    assert.ok(freshStaffToken);
  });

  await t.test("19 - Owner can reset staff password", async () => {
    const response = await api
      .patch(
        `/api/staff/${createdStaffId}/reset-password`
      )
      .set("Authorization", bearer(ownerToken))
      .send({
        newPassword,
      });

    assert.equal(response.status, 200);

    assertSafeUser(response.body.data);
  });

  await t.test("20 - Previous password is rejected", async () => {
    const response = await login(
      staffUsername,
      initialPassword
    );

    assert.equal(response.status, 401);
  });

  await t.test("21 - Password reset invalidates previous JWT", async () => {
    const response = await api
      .get("/api/auth/me")
      .set(
        "Authorization",
        bearer(freshStaffToken)
      );

    assert.equal(response.status, 401);
  });

  await t.test("22 - New password works", async () => {
    const response = await login(
      staffUsername,
      newPassword
    );

    assert.equal(response.status, 200);

    const token = response.body.data.accessToken;

    const profile = await api
      .get("/api/auth/me")
      .set("Authorization", bearer(token));

    assert.equal(profile.status, 200);
  });

  await t.test("23 - Current password reuse is rejected", async () => {
    const response = await api
      .patch(
        `/api/staff/${createdStaffId}/reset-password`
      )
      .set("Authorization", bearer(ownerToken))
      .send({
        newPassword,
      });

    assert.equal(response.status, 400);
  });

  await t.test("24 - Manager cannot access staff management", async () => {
    const response = await api
      .get("/api/staff")
      .set("Authorization", bearer(managerToken));

    assert.equal(response.status, 403);
  });

  await t.test("25 - Staff cannot access staff management", async () => {
    const response = await api
      .get("/api/staff")
      .set("Authorization", bearer(staffToken));

    assert.equal(response.status, 403);
  });

  await t.test("26 - Unauthenticated access is rejected", async () => {
    const response = await api.get("/api/staff");

    assert.equal(response.status, 401);
  });

  await t.test("27 - Owner cannot deactivate own account", async () => {
    const response = await api
      .patch(
        `/api/staff/${fixtures.storeA.owner.id}/status`
      )
      .set("Authorization", bearer(ownerToken))
      .send({
        status: "inactive",
      });

    assert.equal(response.status, 404);
  });

  await t.test("28 - Owner cannot reset own password through staff API", async () => {
    const response = await api
      .patch(
        `/api/staff/${fixtures.storeA.owner.id}/reset-password`
      )
      .set("Authorization", bearer(ownerToken))
      .send({
        newPassword,
      });

    assert.equal(response.status, 404);
  });
});
