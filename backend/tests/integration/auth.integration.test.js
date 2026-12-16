
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import request from "supertest";
import jwt from "jsonwebtoken";

import app from "../../src/app.js";

import {
  User,
  Store,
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
let ownerToken;
let staffToken;

const login = (username, password) => {
  return api
    .post("/api/auth/login")
    .send({ username, password });
};

const getToken = async (account) => {
  const response = await login(
    account.username,
    account.password
  );

  assert.equal(response.status, 200);

  return response.body.data.accessToken;
};

const getProfile = (token) => {
  return api
    .get("/api/auth/me")
    .set("Authorization", `Bearer ${token}`);
};

const createToken = (
  payloadOverrides = {},
  optionOverrides = {},
  secret = process.env.JWT_SECRET
) => {
  return jwt.sign(
    {
      storeId: fixtures.storeA.id,
      role: "owner",
      type: "access",
      tokenVersion: 0,
      ...payloadOverrides,
    },
    secret,
    {
      subject: fixtures.storeA.owner.id,
      expiresIn: "1h",
      algorithm: "HS256",
      issuer: "apnastore-api",
      audience: "apnastore-client",
      ...optionOverrides,
    }
  );
};

before(async () => {
  await connectTestDatabase();
  await User.init();

  fixtures = await createTestFixtures();

  ownerToken = await getToken(
    fixtures.storeA.owner
  );

  staffToken = await getToken(
    fixtures.storeA.staff
  );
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

// Valid authentication
test("Valid access token is accepted", async () => {
  const response = await getProfile(ownerToken);

  assert.equal(response.status, 200);
  assert.equal(response.body.data.user.role, "owner");
});

test("Authentication response excludes sensitive fields", async () => {
  const response = await getProfile(ownerToken);

  assert.equal(response.status, 200);

  const user = response.body.data.user;

  for (const field of [
    "password",
    "tokenVersion",
    "passwordChangedAt",
    "__v",
  ]) {
    assert.equal(Object.hasOwn(user, field), false);
  }

  assert.equal(
    response.headers["cache-control"],
    "no-store"
  );
});

// Authorization header validation
test("Missing authorization header is rejected", async () => {
  const response = await api.get("/api/auth/me");

  assert.equal(response.status, 401);
});

test("Incorrect authorization scheme is rejected", async () => {
  const response = await api
    .get("/api/auth/me")
    .set("Authorization", `Basic ${ownerToken}`);

  assert.equal(response.status, 401);
});

test("Malformed access token is rejected", async () => {
  const response = await getProfile(
    "invalid.jwt.token"
  );

  assert.equal(response.status, 401);
});

// JWT security
test("Expired JWT is rejected", async () => {
  const token = createToken(
    {},
    { expiresIn: -60 }
  );

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("Tampered JWT signature is rejected", async () => {
  const parts = ownerToken.split(".");

  parts[2] =
    (parts[2][0] === "A" ? "B" : "A") +
    parts[2].slice(1);

  const response = await getProfile(
    parts.join(".")
  );

  assert.equal(response.status, 401);
});

test("JWT signed with incorrect secret is rejected", async () => {
  const token = createToken(
    {},
    {},
    randomBytes(64).toString("hex")
  );

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("JWT with incorrect issuer is rejected", async () => {
  const token = createToken(
    {},
    { issuer: "unknown-api" }
  );

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("JWT with incorrect audience is rejected", async () => {
  const token = createToken(
    {},
    { audience: "unknown-client" }
  );

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("JWT with unsupported algorithm is rejected", async () => {
  const token = createToken(
    {},
    { algorithm: "HS384" }
  );

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("Incorrect token type is rejected", async () => {
  const token = createToken({
    type: "refresh",
  });

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("Invalid token version is rejected", async () => {
  const token = createToken({
    tokenVersion: -1,
  });

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("Mismatched token version is rejected", async () => {
  const token = createToken({
    tokenVersion: 999,
  });

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

// Account and store isolation
test("Invalid user identifier is rejected", async () => {
  const token = createToken(
    {},
    { subject: "invalid-user-id" }
  );

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("Nonexistent account is rejected", async () => {
  const token = createToken(
    {},
    {
      subject: randomBytes(12).toString("hex"),
    }
  );

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("Cross-store JWT mismatch is rejected", async () => {
  const token = createToken({
    storeId: fixtures.storeB.id,
  });

  const response = await getProfile(token);

  assert.equal(response.status, 401);
});

test("Database role overrides JWT role claim", async () => {
  const token = createToken(
    {
      role: "owner",
    },
    {
      subject: fixtures.storeA.staff.id,
    }
  );

  const profile = await getProfile(token);

  assert.equal(profile.status, 200);
  assert.equal(profile.body.data.user.role, "staff");

  const staffManagement = await api
    .get("/api/staff")
    .set("Authorization", `Bearer ${token}`);

  assert.equal(staffManagement.status, 403);
});

test("Inactive store blocks authentication", async () => {
  const token = await getToken(
    fixtures.storeB.owner
  );

  await Store.updateOne(
    { _id: fixtures.storeB.id },
    { $set: { isActive: false } }
  );

  try {
    const profile = await getProfile(token);

    assert.equal(profile.status, 403);

    const response = await login(
      fixtures.storeB.owner.username,
      fixtures.storeB.owner.password
    );

    assert.equal(response.status, 403);
  } finally {
    await Store.updateOne(
      { _id: fixtures.storeB.id },
      { $set: { isActive: true } }
    );
  }
});

// Login security
test("Unknown username and wrong password return equivalent errors", async () => {
  const unknownUser = await login(
    `unknown_${randomBytes(5).toString("hex")}`,
    "IncorrectPassword123"
  );

  const wrongPassword = await login(
    fixtures.storeA.staff.username,
    "IncorrectPassword123"
  );

  assert.equal(unknownUser.status, 401);
  assert.equal(wrongPassword.status, 401);

  assert.equal(
    unknownUser.body.message,
    wrongPassword.body.message
  );
});

test("Invalid login data is rejected", async () => {
  const response = await api
    .post("/api/auth/login")
    .send({
      username: { $ne: null },
      password: "IncorrectPassword123",
    });

  assert.equal(response.status, 400);
});

test("Failed login attempts do not invalidate existing sessions", async () => {
  const response = await getProfile(staffToken);

  assert.equal(response.status, 200);
});

test("Repeated failed login attempts are rate limited", async () => {
  let blocked = false;

  for (let attempt = 0; attempt < 11; attempt++) {
    const response = await login(
      fixtures.storeA.owner.username,
      "IncorrectPassword123"
    );

    if (response.status === 429) {
      blocked = true;
      break;
    }

    assert.equal(response.status, 401);
  }

  assert.equal(blocked, true);
});
