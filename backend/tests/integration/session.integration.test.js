
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

import app from "../../src/app.js";
import { User } from "../../src/models/index.js";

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

const getProfile = (token) => {
  return api
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);
};

const logoutAll = (token) => {
  return api
    .post("/api/auth/logout-all")
    .set("Authorization", `Bearer ${token}`);
};

before(async () => {
  await connectTestDatabase();
  await User.init();

  fixtures = await createTestFixtures();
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

test("Unauthenticated logout is rejected", async () => {
  const response = await api
    .post("/api/auth/logout-all");

  assert.equal(response.status, 401);
});

test("Logout request cannot target another user", async () => {
  const token = await login(fixtures.storeA.staff);

  const response = await api
    .post("/api/auth/logout-all")
    .set("Authorization", `Bearer ${token}`)
    .send({
      userId: fixtures.storeA.owner.id,
    });

  assert.equal(response.status, 400);

  const profile = await getProfile(token);

  assert.equal(profile.status, 200);
});

for (const role of ["owner", "manager", "staff"]) {
  test(`${role} can invalidate all personal sessions`, async () => {
    const account = fixtures.storeA[role];

    const deviceOneToken = await login(account);
    const deviceTwoToken = await login(account);
    const deviceThreeToken = await login(account);

    for (const token of [
      deviceOneToken,
      deviceTwoToken,
      deviceThreeToken,
    ]) {
      const response = await getProfile(token);

      assert.equal(response.status, 200);
    }

    const previousUser = await User.findById(
      account.id
    ).select("+password tokenVersion");

    const response = await logoutAll(deviceOneToken);

    assert.equal(response.status, 200);

    assert.equal(
      response.body.data.sessionsInvalidated,
      true
    );

    assert.equal(
      response.body.data.requiresLogin,
      true
    );

    // All previous sessions must be invalidated
    for (const token of [
      deviceOneToken,
      deviceTwoToken,
      deviceThreeToken,
    ]) {
      const profile = await getProfile(token);

      assert.equal(profile.status, 401);
    }

    const updatedUser = await User.findById(
      account.id
    ).select("+password tokenVersion");

    assert.equal(
      updatedUser.tokenVersion,
      (previousUser.tokenVersion ?? 0) + 1
    );

    // Password and account details must remain unchanged
    assert.equal(
      updatedUser.password,
      previousUser.password
    );

    assert.equal(
      updatedUser.role,
      previousUser.role
    );

    assert.equal(
      updatedUser.status,
      previousUser.status
    );

    assert.deepEqual(
      updatedUser.permissions.toObject(),
      previousUser.permissions.toObject()
    );

    // Sensitive data must not be returned
    assert.equal(
      Object.hasOwn(response.body.data, "tokenVersion"),
      false
    );

    assert.equal(
      Object.hasOwn(response.body.data, "password"),
      false
    );

    // Existing password must still work
    const newToken = await login(account);

    const newSession = await getProfile(newToken);

    assert.equal(newSession.status, 200);
  });
}

test("Logout does not affect other users or stores", async () => {
  const ownerToken = await login(fixtures.storeA.owner);
  const staffToken = await login(fixtures.storeA.staff);
  const foreignToken = await login(fixtures.storeB.staff);

  const response = await logoutAll(ownerToken);

  assert.equal(response.status, 200);

  const staffSession = await getProfile(staffToken);
  const foreignSession = await getProfile(foreignToken);

  assert.equal(staffSession.status, 200);
  assert.equal(foreignSession.status, 200);
});

test("Invalidated token cannot logout again", async () => {
  const token = await login(fixtures.storeA.manager);

  const first = await logoutAll(token);

  assert.equal(first.status, 200);

  const second = await logoutAll(token);

  assert.equal(second.status, 401);
});

test("Concurrent logout requests invalidate sessions only once", async () => {
  const account = fixtures.storeA.owner;

  const token = await login(account);

  const previousUser = await User.findById(
    account.id
  ).select("tokenVersion");

  const responses = await Promise.all([
    logoutAll(token),
    logoutAll(token),
  ]);

  const statuses = responses
    .map((response) => response.status)
    .sort((a, b) => a - b);

  assert.deepEqual(statuses, [200, 401]);

  const updatedUser = await User.findById(
    account.id
  ).select("tokenVersion");

  assert.equal(
    updatedUser.tokenVersion,
    previousUser.tokenVersion + 1
  );
});

test("Legacy account can update profile and invalidate sessions", async () => {
  const account = fixtures.storeB.staff;

  // Simulate an account created before tokenVersion existed
  await User.collection.updateOne(
    {
      _id: (
        await User.findById(account.id)
      )._id,
    },
    {
      $unset: {
        tokenVersion: "",
      },
    }
  );

  const token = await login(account);

  const profile = await api
    .patch("/api/auth/profile")
    .set("Authorization", `Bearer ${token}`)
    .send({
      name: "Updated Legacy Staff",
    });

  assert.equal(profile.status, 200);

  const response = await logoutAll(token);

  assert.equal(response.status, 200);

  const user = await User.findById(
    account.id
  ).select("tokenVersion");

  assert.equal(user.tokenVersion, 1);

  const oldSession = await getProfile(token);

  assert.equal(oldSession.status, 401);
});

test("Inactive account cannot logout all devices", async () => {
  const ownerToken = await login(fixtures.storeB.owner);
  const staffToken = await login(fixtures.storeB.staff);

  const deactivate = await api
    .patch(
      `/api/staff/${fixtures.storeB.staff.id}/status`
    )
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({
      status: "inactive",
    });

  assert.equal(deactivate.status, 200);

  const response = await logoutAll(staffToken);

  assert.equal(response.status, 403);
});
