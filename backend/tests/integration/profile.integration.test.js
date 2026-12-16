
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
let ownerToken;
let managerToken;
let staffToken;

const bearer = (token) => `Bearer ${token}`;

const login = async (user) => {
  const response = await api
    .post("/api/auth/login")
    .send({
      username: user.username,
      password: user.password,
    });

  assert.equal(response.status, 200);

  return response.body.data.accessToken;
};

const updateProfile = (token, data) => {
  return api
    .patch("/api/auth/profile")
    .set("Authorization", bearer(token))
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

test("Owner can update personal profile", async () => {
  const response = await updateProfile(ownerToken, {
    name: "Updated Owner",
    email: "OWNER@EXAMPLE.COM",
    phone: "+91 98765 43210",
    preferredLanguage: "hi",
  });

  assert.equal(response.status, 200);

  const user = response.body.data;

  assert.equal(user.name, "Updated Owner");
  assert.equal(user.email, "owner@example.com");
  assert.equal(user.phone, "9876543210");
  assert.equal(user.preferredLanguage, "hi");
  assert.equal(user.role, "owner");
});

test("Manager can update personal profile", async () => {
  const response = await updateProfile(managerToken, {
    name: "Updated Manager",
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.name, "Updated Manager");
  assert.equal(response.body.data.role, "manager");
});

test("Staff can update personal profile", async () => {
  const response = await updateProfile(staffToken, {
    name: "Updated Staff",
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.name, "Updated Staff");
  assert.equal(response.body.data.role, "staff");
});

test("Updated profile is persisted", async () => {
  const response = await updateProfile(staffToken, {
    preferredLanguage: "hi",
  });

  assert.equal(response.status, 200);

  const profile = await api
    .get("/api/auth/me")
    .set("Authorization", bearer(staffToken));

  assert.equal(profile.status, 200);

  assert.equal(
    profile.body.data.user.preferredLanguage,
    "hi"
  );
});

test("Unauthenticated profile update is rejected", async () => {
  const response = await api
    .patch("/api/auth/profile")
    .send({ name: "Unauthorized User" });

  assert.equal(response.status, 401);
});

const invalidRequests = [
  ["Empty request", {}],
  ["Empty name", { name: "   " }],
  ["Invalid email", { email: "invalid-email" }],
  ["Invalid phone", { phone: "12345" }],
  ["Invalid language", { preferredLanguage: "fr" }],
  ["Role escalation", { role: "owner" }],
  ["Permission modification", {
    permissions: { canViewProfit: true },
  }],
  ["Username modification", { username: "new_username" }],
  ["Password modification", { password: "new_password" }],
  ["Store modification", {
    storeId: "000000000000000000000001",
  }],
  ["Status modification", { status: "inactive" }],
  ["Token version modification", { tokenVersion: 999 }],
  ["Unknown field", { unknownField: true }],
];

for (const [description, body] of invalidRequests) {
  test(`${description} is rejected`, async () => {
    const response = await updateProfile(
      staffToken,
      body
    );

    assert.equal(response.status, 400);
  });
}

test("Users cannot modify another account", async () => {
  const response = await updateProfile(staffToken, {
    _id: fixtures.storeA.owner.id,
    name: "Unauthorized Update",
  });

  assert.equal(response.status, 400);
});

test("Profile response does not expose sensitive fields", async () => {
  const response = await updateProfile(staffToken, {
    name: "Secure Staff",
  });

  assert.equal(response.status, 200);

  const user = response.body.data;

  assert.equal(Object.hasOwn(user, "password"), false);
  assert.equal(Object.hasOwn(user, "tokenVersion"), false);
  assert.equal(Object.hasOwn(user, "passwordChangedAt"), false);
});

test("Optional contact information can be cleared", async () => {
  const response = await updateProfile(ownerToken, {
    email: "",
    phone: "",
  });

  assert.equal(response.status, 200);
  assert.equal(response.body.data.email, "");
  assert.equal(response.body.data.phone, "");
});

test("Rejected updates do not modify protected fields", async () => {
  const user = await User.findById(
    fixtures.storeA.staff.id
  );

  assert.equal(user.role, "staff");
  assert.equal(user.status, "active");
  assert.equal(user.permissions.canViewProfit, false);
  assert.equal(user.tokenVersion ?? 0, 0);

  assert.equal(
    user.storeId.toString(),
    fixtures.storeA.id
  );
});

test("Inactive account cannot update profile", async () => {
  const response = await api
    .patch(`/api/staff/${fixtures.storeA.staff.id}/status`)
    .set("Authorization", bearer(ownerToken))
    .send({ status: "inactive" });

  assert.equal(response.status, 200);

  const profile = await updateProfile(staffToken, {
    name: "Inactive Staff",
  });

  assert.equal(profile.status, 403);
});
