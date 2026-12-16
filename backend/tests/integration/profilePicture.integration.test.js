
import { before, after, test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  connectTestDatabase,
  disconnectTestDatabase,
} from "../helpers/testDatabase.js";
import mongoose from "mongoose";
import request from "supertest";
import sharp from "sharp";

import app from "../../src/app.js";

import User from "../../src/models/User.js";
import Store from "../../src/models/Store.js";

const baseURL = "/api/auth";

const suffix = randomBytes(6).toString("hex");
const password = randomBytes(16).toString("hex");

const storeAId = new mongoose.Types.ObjectId();
const storeBId = new mongoose.Types.ObjectId();

const accounts = {
  owner: {
    _id: new mongoose.Types.ObjectId(),
    username: `owner_${suffix}`,
    role: "owner",
    storeId: storeAId,
  },

  manager: {
    _id: new mongoose.Types.ObjectId(),
    username: `manager_${suffix}`,
    role: "manager",
    storeId: storeAId,
  },

  staff: {
    _id: new mongoose.Types.ObjectId(),
    username: `staff_${suffix}`,
    role: "staff",
    storeId: storeAId,
  },

  otherOwner: {
    _id: new mongoose.Types.ObjectId(),
    username: `other_${suffix}`,
    role: "owner",
    storeId: storeBId,
  },
};

let cleanupAllowed = false;

let imageA;
let imageB;

const tokens = {};

const createImage = async (background) => {
  const buffer = await sharp({
    create: {
      width: 400,
      height: 300,
      channels: 3,
      background,
    },
  })
    .png()
    .toBuffer();

  return `data:image/png;base64,${buffer.toString("base64")}`;
};

const login = async (account) => {
  const response = await request(app)
    .post(`${baseURL}/login`)
    .send({
      username: account.username,
      password,
    });

  assert.equal(response.status, 200);

  return response.body.data;
};

const upload = (token, profilePicture, extra = {}) => {
  return request(app)
    .patch(`${baseURL}/profile-picture`)
    .set("Authorization", `Bearer ${token}`)
    .send({
      profilePicture,
      ...extra,
    });
};

const getMe = (token) => {
  return request(app)
    .get(`${baseURL}/me`)
    .set("Authorization", `Bearer ${token}`);
};

const remove = (token) => {
  return request(app)
    .delete(`${baseURL}/profile-picture`)
    .set("Authorization", `Bearer ${token}`);
};

const getStoredPicture = async (account) => {
  const user = await User.findById(account._id)
    .select("profilePicture")
    .lean();

  return user?.profilePicture || "";
};

// Test environment setup
before(async () => {
  assert.equal(
    process.env.NODE_ENV,
    "test",
    "Integration tests require NODE_ENV=test"
  );

  mongoose.set("autoIndex", false);
  mongoose.set("autoCreate", false);

 await connectTestDatabase();

  // Prevent fixture writes to the production database.
  assert.match(
    mongoose.connection.name,
    /^apnastore[-_]test(?:[-_][a-z0-9]+)*$/i,
    "Unsafe database: use the dedicated ApnaStore test database"
  );

  cleanupAllowed = true;

  await Store.create([
    {
      _id: storeAId,
      name: `Picture Test Store A ${suffix}`,
    },
    {
      _id: storeBId,
      name: `Picture Test Store B ${suffix}`,
    },
  ]);

  for (const account of Object.values(accounts)) {
    await User.create({
      ...account,
      name: `Test ${account.role}`,
      password,
      status: "active",
    });
  }

  imageA = await createImage("#16803D");
  imageB = await createImage("#2563EB");

  for (const [key, account] of Object.entries(accounts)) {
    const result = await login(account);
    tokens[key] = result.accessToken;
  }
});

// Clean up only the records created by these tests.
after(async () => {
  try {
    if (cleanupAllowed) {
      await User.deleteMany({
        _id: {
          $in: Object.values(accounts).map(
            (account) => account._id
          ),
        },
      });

      await Store.deleteMany({
        _id: {
          $in: [storeAId, storeBId],
        },
      });
    }
  } finally {
    await disconnectTestDatabase();
  }
});

// Test 1
test("Rejects unauthenticated picture upload", async () => {
  const response = await request(app)
    .patch(`${baseURL}/profile-picture`)
    .send({ profilePicture: imageA });

  assert.equal(response.status, 401);
});

// Test 2
test("Rejects unauthenticated picture removal", async () => {
  const response = await request(app)
    .delete(`${baseURL}/profile-picture`);

  assert.equal(response.status, 401);
});

// Test 3
test("Owner can upload a profile picture", async () => {
  const response = await upload(tokens.owner, imageA);

  assert.equal(response.status, 200);

  const picture = response.body.data.profilePicture;

  assert.ok(picture.startsWith("data:image/webp;base64,"));

  assert.equal(
    await getStoredPicture(accounts.owner),
    picture
  );

  const buffer = Buffer.from(
    picture.split(",")[1],
    "base64"
  );

  const metadata = await sharp(buffer).metadata();

  assert.equal(metadata.width, 256);
  assert.equal(metadata.height, 256);
  assert.equal(metadata.format, "webp");

  assert.ok(buffer.length <= 100 * 1024);

  assert.equal(
    response.headers["cache-control"],
    "no-store"
  );
});

// Test 4
test("Saved picture is returned by GET /me", async () => {
  const response = await getMe(tokens.owner);

  assert.equal(response.status, 200);

  assert.ok(
    response.body.data.user.profilePicture.startsWith(
      "data:image/webp;base64,"
    )
  );

  assert.equal(
    response.body.data.user.profilePicture,
    await getStoredPicture(accounts.owner)
  );
});

// Test 5
test("Profile picture persists after signing in again", async () => {
  const result = await login(accounts.owner);

  assert.equal(
    result.user.profilePicture,
    await getStoredPicture(accounts.owner)
  );
});

// Test 6
test("Owner can replace an existing profile picture", async () => {
  const previousPicture =
    await getStoredPicture(accounts.owner);

  const response = await upload(tokens.owner, imageB);

  assert.equal(response.status, 200);

  const newPicture = response.body.data.profilePicture;

  assert.notEqual(previousPicture, newPicture);

  assert.equal(
    await getStoredPicture(accounts.owner),
    newPicture
  );
});

// Test 7
test("Manager can upload their own picture", async () => {
  const response = await upload(tokens.manager, imageA);

  assert.equal(response.status, 200);

  assert.ok(
    await getStoredPicture(accounts.manager)
  );
});

// Test 8
test("Staff can upload their own picture", async () => {
  const response = await upload(tokens.staff, imageA);

  assert.equal(response.status, 200);

  assert.ok(
    await getStoredPicture(accounts.staff)
  );
});

// Test 9
test("Users cannot modify another user's picture", async () => {
  const beforePicture =
    await getStoredPicture(accounts.owner);

  const response = await upload(
    tokens.staff,
    imageB,
    {
      userId: accounts.owner._id.toString(),
    }
  );

  assert.equal(response.status, 400);

  assert.equal(
    await getStoredPicture(accounts.owner),
    beforePicture
  );
});

// Test 10
test("Prevents cross-store picture modifications", async () => {
  const beforePicture =
    await getStoredPicture(accounts.otherOwner);

  const response = await upload(
    tokens.owner,
    imageA,
    {
      storeId: storeBId.toString(),
      userId: accounts.otherOwner._id.toString(),
    }
  );

  assert.equal(response.status, 400);

  assert.equal(
    await getStoredPicture(accounts.otherOwner),
    beforePicture
  );
});

// Test 11
test("Invalid images do not overwrite saved pictures", async () => {
  const previousPicture =
    await getStoredPicture(accounts.owner);

  const response = await upload(
    tokens.owner,
    "data:image/png;base64,INVALID!"
  );

  assert.equal(response.status, 400);

  assert.equal(
    await getStoredPicture(accounts.owner),
    previousPicture
  );
});

// Test 12
test("Rejects picture updates through normal profile endpoint", async () => {
  const response = await request(app)
    .patch(`${baseURL}/profile`)
    .set("Authorization", `Bearer ${tokens.owner}`)
    .send({
      profilePicture: imageA,
    });

  assert.equal(response.status, 400);
});

// Test 13
test("Normal profile updates preserve profile pictures", async () => {
  const previousPicture =
    await getStoredPicture(accounts.owner);

  const response = await request(app)
    .patch(`${baseURL}/profile`)
    .set("Authorization", `Bearer ${tokens.owner}`)
    .send({
      name: "Updated Test Owner",
    });

  assert.equal(response.status, 200);

  assert.equal(
    await getStoredPicture(accounts.owner),
    previousPicture
  );
});

// Test 14
test("Inactive accounts cannot upload or remove pictures", async () => {
  await User.updateOne(
    { _id: accounts.staff._id },
    { $set: { status: "inactive" } }
  );

  try {
    const uploadResponse = await upload(
      tokens.staff,
      imageB
    );

    assert.equal(uploadResponse.status, 403);

    const removeResponse = await remove(tokens.staff);

    assert.equal(removeResponse.status, 403);
  } finally {
    await User.updateOne(
      { _id: accounts.staff._id },
      { $set: { status: "active" } }
    );
  }
});

// Test 15
test("Rejects picture operations using invalidated sessions", async () => {
  await User.updateOne(
    { _id: accounts.manager._id },
    { $inc: { tokenVersion: 1 } }
  );

  const response = await upload(
    tokens.manager,
    imageB
  );

  assert.equal(response.status, 401);
});

// Test 16
test("Owner can remove their profile picture", async () => {
  const response = await remove(tokens.owner);

  assert.equal(response.status, 200);
  assert.equal(response.body.data.profilePicture, "");

  assert.equal(
    await getStoredPicture(accounts.owner),
    ""
  );
});

// Test 17
test("Removing an already removed picture is safe", async () => {
  const response = await remove(tokens.owner);

  assert.equal(response.status, 200);
  assert.equal(response.body.data.profilePicture, "");
});

// Test 18
test("Removed picture remains empty after login", async () => {
  const result = await login(accounts.owner);

  assert.equal(result.user.profilePicture, "");
});

// Test 19
test("Removing owner's picture does not affect staff", async () => {
  assert.ok(
    await getStoredPicture(accounts.staff)
  );

  assert.equal(
    await getStoredPicture(accounts.owner),
    ""
  );
});