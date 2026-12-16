
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import request from "supertest";
import bcrypt from "bcryptjs";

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

const generatePassword = () =>
  randomBytes(24).toString("hex");

const login = (username, password) => {
  return api
    .post("/api/auth/login")
    .send({ username, password });
};

const getToken = async (user) => {
  const response = await login(
    user.username,
    user.password
  );

  assert.equal(response.status, 200);

  return response.body.data.accessToken;
};

const changePassword = (token, body) => {
  return api
    .patch("/api/auth/change-password")
    .set("Authorization", bearer(token))
    .send(body);
};

const getProfile = (token) => {
  return api
    .get("/api/auth/me")
    .set("Authorization", bearer(token));
};

before(async () => {
  await connectTestDatabase();
  await User.init();

  fixtures = await createTestFixtures();

  ownerToken = await getToken(fixtures.storeA.owner);
  managerToken = await getToken(fixtures.storeA.manager);
  staffToken = await getToken(fixtures.storeA.staff);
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

// Authentication
test("Unauthenticated password change is rejected", async () => {
  const response = await api
    .patch("/api/auth/change-password")
    .send({
      currentPassword: "invalid-password",
      newPassword: generatePassword(),
    });

  assert.equal(response.status, 401);
});

// Validation
test("Empty password request is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {}
  );

  assert.equal(response.status, 400);
});

test("Missing current password is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {
      newPassword: generatePassword(),
    }
  );

  assert.equal(response.status, 400);
});

test("Missing new password is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {
      currentPassword: fixtures.storeA.staff.password,
    }
  );

  assert.equal(response.status, 400);
});

test("Incorrect current password is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {
      currentPassword: generatePassword(),
      newPassword: generatePassword(),
    }
  );

  assert.equal(response.status, 400);
});

test("Short new password is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {
      currentPassword: fixtures.storeA.staff.password,
      newPassword: "short",
    }
  );

  assert.equal(response.status, 400);
});

test("Password exceeding 72 bytes is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {
      currentPassword: fixtures.storeA.staff.password,
      newPassword: "a".repeat(73),
    }
  );

  assert.equal(response.status, 400);
});

test("Current password reuse is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {
      currentPassword: fixtures.storeA.staff.password,
      newPassword: fixtures.storeA.staff.password,
    }
  );

  assert.equal(response.status, 400);
});

test("Changing another user's password is rejected", async () => {
  const response = await changePassword(
    staffToken,
    {
      userId: fixtures.storeA.owner.id,
      currentPassword: fixtures.storeA.staff.password,
      newPassword: generatePassword(),
    }
  );

  assert.equal(response.status, 400);
});

test("Rejected changes do not invalidate existing session", async () => {
  const response = await getProfile(staffToken);

  assert.equal(response.status, 200);

  const user = await User.findById(
    fixtures.storeA.staff.id
  ).select("+password tokenVersion");

  assert.equal(user.tokenVersion ?? 0, 0);

  assert.equal(
    await bcrypt.compare(
      fixtures.storeA.staff.password,
      user.password
    ),
    true
  );
});

// Successful password change for each role
for (const role of ["owner", "manager", "staff"]) {
  test(`${role} can securely change personal password`, async () => {
    const account = fixtures.storeA[role];

    const token = {
      owner: ownerToken,
      manager: managerToken,
      staff: staffToken,
    }[role];

    const newPassword = generatePassword();

    const beforeUpdate = await User.findById(
      account.id
    ).select("+password tokenVersion");

    const response = await changePassword(token, {
      currentPassword: account.password,
      newPassword,
    });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.requiresLogin, true);

    assert.ok(response.body.data.passwordChangedAt);

    // Verify sensitive fields are not exposed
    for (const field of [
      "password",
      "currentPassword",
      "newPassword",
      "tokenVersion",
    ]) {
      assert.equal(
        Object.hasOwn(response.body.data, field),
        false
      );
    }

    const updatedUser = await User.findById(
      account.id
    ).select("+password tokenVersion passwordChangedAt");

    assert.ok(updatedUser);

    assert.equal(
      updatedUser.password === newPassword,
      false
    );

    assert.equal(
      await bcrypt.compare(
        newPassword,
        updatedUser.password
      ),
      true
    );

    assert.equal(
      updatedUser.tokenVersion,
      (beforeUpdate.tokenVersion ?? 0) + 1
    );

    assert.ok(updatedUser.passwordChangedAt);

    // Previous session must be invalid
    const oldSession = await getProfile(token);

    assert.equal(oldSession.status, 401);

    // Previous password must be rejected
    const oldLogin = await login(
      account.username,
      account.password
    );

    assert.equal(oldLogin.status, 401);

    // New password must work
    const newLogin = await login(
      account.username,
      newPassword
    );

    assert.equal(newLogin.status, 200);

    const newToken = newLogin.body.data.accessToken;

    assert.ok(newToken);

    const newSession = await getProfile(newToken);

    assert.equal(newSession.status, 200);
    assert.equal(newSession.body.data.user.role, role);
  });
}

// Cross-store protection
test("Another store's password remains unchanged", async () => {
  const response = await login(
    fixtures.storeB.staff.username,
    fixtures.storeB.staff.password
  );

  assert.equal(response.status, 200);
});

// Inactive account protection
test("Inactive account cannot change password", async () => {
  const ownerBToken = await getToken(
    fixtures.storeB.owner
  );

  const staffBToken = await getToken(
    fixtures.storeB.staff
  );

  const deactivate = await api
    .patch(
      `/api/staff/${fixtures.storeB.staff.id}/status`
    )
    .set("Authorization", bearer(ownerBToken))
    .send({
      status: "inactive",
    });

  assert.equal(deactivate.status, 200);

  const response = await changePassword(
    staffBToken,
    {
      currentPassword: fixtures.storeB.staff.password,
      newPassword: generatePassword(),
    }
  );

  assert.equal(response.status, 403);
});

// Rate limiting
test("Repeated failed password changes are rate limited", async () => {
  const token = await getToken(fixtures.storeB.owner);

  for (let attempt = 0; attempt < 10; attempt++) {
    const response = await changePassword(token, {
      currentPassword: generatePassword(),
      newPassword: generatePassword(),
    });

    assert.equal(response.status, 400);
  }

  const blocked = await changePassword(token, {
    currentPassword: generatePassword(),
    newPassword: generatePassword(),
  });

  assert.equal(blocked.status, 429);
});
