
import test, {
  before,
  after,
} from "node:test";

import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import request from "supertest";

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

const api = request(app);

let fixtures;
let ownerAToken;
let ownerBToken;

const bearer = (token) => `Bearer ${token}`;

const login = async (username, password) => {
  const response = await api
    .post("/api/auth/login")
    .send({
      username,
      password,
    });

  assert.equal(response.status, 200);

  return response.body.data.accessToken;
};

// Prepare test database
before(async () => {
  await connectTestDatabase();

  await User.init();

  fixtures = await createTestFixtures();

  ownerAToken = await login(
    fixtures.storeA.owner.username,
    fixtures.storeA.owner.password
  );

  ownerBToken = await login(
    fixtures.storeB.owner.username,
    fixtures.storeB.owner.password
  );

  console.log("Store isolation test setup complete");
});

// Clean up after testing
after(async () => {
  try {
    if (fixtures) {
      await cleanupTestFixtures(fixtures);
    }
  } finally {
    await disconnectTestDatabase();
  }
});

test("Cross-store staff data isolation", async (t) => {

  await t.test("01 - Owner A sees only Store A staff", async () => {
    const response = await api
      .get("/api/staff")
      .set("Authorization", bearer(ownerAToken));

    assert.equal(response.status, 200);

    const staff = response.body.data.staff;

    assert.equal(staff.length, 2);

    assert.ok(
      staff.every(
        (user) => user.storeId === fixtures.storeA.id
      )
    );

    assert.equal(
      response.body.data.summary.totalStaff,
      2
    );
  });

  await t.test("02 - Owner B sees only Store B staff", async () => {
    const response = await api
      .get("/api/staff")
      .set("Authorization", bearer(ownerBToken));

    assert.equal(response.status, 200);

    const staff = response.body.data.staff;

    assert.equal(staff.length, 1);

    assert.ok(
      staff.every(
        (user) => user.storeId === fixtures.storeB.id
      )
    );

    assert.equal(
      response.body.data.summary.totalStaff,
      1
    );
  });

  await t.test("03 - Cross-store staff search returns no results", async () => {
    const response = await api
      .get("/api/staff")
      .query({
        search: fixtures.storeB.staff.username,
      })
      .set("Authorization", bearer(ownerAToken));

    assert.equal(response.status, 200);

    assert.equal(
      response.body.data.staff.length,
      0
    );

    assert.equal(
      response.body.data.pagination.totalResults,
      0
    );
  });

  await t.test("04 - Owner can retrieve own store staff", async () => {
    const response = await api
      .get(`/api/staff/${fixtures.storeA.staff.id}`)
      .set("Authorization", bearer(ownerAToken));

    assert.equal(response.status, 200);

    assert.equal(
      response.body.data._id,
      fixtures.storeA.staff.id
    );
  });

  await t.test("05 - Cross-store staff retrieval is blocked", async () => {
    const response = await api
      .get(`/api/staff/${fixtures.storeB.staff.id}`)
      .set("Authorization", bearer(ownerAToken));

    assert.equal(response.status, 404);
  });

  await t.test("06 - Reverse cross-store retrieval is blocked", async () => {
    const response = await api
      .get(`/api/staff/${fixtures.storeA.staff.id}`)
      .set("Authorization", bearer(ownerBToken));

    assert.equal(response.status, 404);
  });

  await t.test("07 - Cross-store profile update is blocked", async () => {
    const response = await api
      .patch(`/api/staff/${fixtures.storeB.staff.id}`)
      .set("Authorization", bearer(ownerAToken))
      .send({
        name: "Unauthorized Name Change",
      });

    assert.equal(response.status, 404);
  });

  await t.test("08 - Cross-store permission update is blocked", async () => {
    const response = await api
      .patch(`/api/staff/${fixtures.storeB.staff.id}`)
      .set("Authorization", bearer(ownerAToken))
      .send({
        permissions: {
          canManageInventory: true,
        },
      });

    assert.equal(response.status, 404);
  });

  await t.test("09 - Cross-store role update is blocked", async () => {
    const response = await api
      .patch(`/api/staff/${fixtures.storeB.staff.id}`)
      .set("Authorization", bearer(ownerAToken))
      .send({
        role: "manager",
      });

    assert.equal(response.status, 404);
  });

  await t.test("10 - Cross-store deactivation is blocked", async () => {
    const response = await api
      .patch(
        `/api/staff/${fixtures.storeB.staff.id}/status`
      )
      .set("Authorization", bearer(ownerAToken))
      .send({
        status: "inactive",
      });

    assert.equal(response.status, 404);
  });

  await t.test("11 - Cross-store password reset is blocked", async () => {
    const response = await api
      .patch(
        `/api/staff/${fixtures.storeB.staff.id}/reset-password`
      )
      .set("Authorization", bearer(ownerAToken))
      .send({
        newPassword:
          randomBytes(24).toString("hex"),
      });

    assert.equal(response.status, 404);
  });

  await t.test("12 - Store ownership cannot be modified", async () => {
    const response = await api
      .patch(`/api/staff/${fixtures.storeA.staff.id}`)
      .set("Authorization", bearer(ownerAToken))
      .send({
        storeId: fixtures.storeB.id,
      });

    assert.equal(response.status, 400);
  });

  await t.test("13 - Staff cannot be promoted to owner", async () => {
    const response = await api
      .patch(`/api/staff/${fixtures.storeA.staff.id}`)
      .set("Authorization", bearer(ownerAToken))
      .send({
        role: "owner",
      });

    assert.equal(response.status, 400);
  });

  await t.test("14 - Owner cannot create another owner through staff API", async () => {
    const response = await api
      .post("/api/staff")
      .set("Authorization", bearer(ownerAToken))
      .send({
        name: "Unauthorized Owner",
        username: `invalid_${fixtures.runId}`,
        password:
          randomBytes(24).toString("hex"),
        role: "owner",
      });

    assert.equal(response.status, 400);
  });

  await t.test("15 - Foreign staff account remains unchanged", async () => {
    const staff = await User.findById(
      fixtures.storeB.staff.id
    );

    assert.ok(staff);

    assert.equal(staff.name, "Test Staff B");
    assert.equal(staff.role, "staff");
    assert.equal(staff.status, "active");

    assert.equal(
      staff.storeId.toString(),
      fixtures.storeB.id
    );

    assert.equal(
      staff.permissions.canManageInventory,
      false
    );

    assert.equal(staff.tokenVersion ?? 0, 0);
  });

  await t.test("16 - Foreign staff original password still works", async () => {
    const token = await login(
      fixtures.storeB.staff.username,
      fixtures.storeB.staff.password
    );

    assert.ok(token);

    const response = await api
      .get("/api/auth/me")
      .set("Authorization", bearer(token));

    assert.equal(response.status, 200);

    assert.equal(
      response.body.data.user.storeId,
      fixtures.storeB.id
    );
  });
});
