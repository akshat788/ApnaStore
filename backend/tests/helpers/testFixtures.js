
import { randomBytes } from "node:crypto";
import mongoose from "mongoose";

import {
  Store,
  User,
} from "../../src/models/index.js";

import {
  USER_ROLES,
  USER_STATUS,
} from "../../src/utils/constants.js";

import {
  resolvePermissions,
} from "../../src/utils/permissions.js";

import {
  assertTestDatabase,
} from "./testDatabase.js";

// Generate unique identifiers for each test run
const createRunId = () => {
  return randomBytes(6).toString("hex");
};

// Generate temporary test passwords
const createPassword = () => {
  return randomBytes(24).toString("hex");
};

// Create a test user
const createTestUser = async ({
  storeId,
  name,
  username,
  role,
  createdBy = null,
}) => {
  assertTestDatabase();

  const password = createPassword();

  const user = await User.create({
    storeId,
    name,
    username,
    password,
    role,
    status: USER_STATUS.ACTIVE,
    preferredLanguage: "en",
    permissions: resolvePermissions(role),
    createdBy,
  });

  return {
    id: user._id.toString(),
    storeId: storeId.toString(),
    username,
    password,
    role,
  };
};

// Create isolated fixtures
export const createTestFixtures = async () => {
  assertTestDatabase();

  const runId = createRunId();

  const storeAId = new mongoose.Types.ObjectId();
  const storeBId = new mongoose.Types.ObjectId();

  const storeIds = [storeAId, storeBId];

  try {
    // Primary test store
    const storeA = await Store.create({
      _id: storeAId,
      name: `Integration Test Store A ${runId}`,
      defaultLanguage: "en",
      billPrefix: "TSA",
      isActive: true,
    });

    // Secondary test store
    const storeB = await Store.create({
      _id: storeBId,
      name: `Integration Test Store B ${runId}`,
      defaultLanguage: "en",
      billPrefix: "TSB",
      isActive: true,
    });

    // Store A owner
    const ownerA = await createTestUser({
      storeId: storeA._id,
      name: "Test Owner A",
      username: `owner_a_${runId}`,
      role: USER_ROLES.OWNER,
    });

    // Store A manager
    const managerA = await createTestUser({
      storeId: storeA._id,
      name: "Test Manager A",
      username: `manager_a_${runId}`,
      role: USER_ROLES.MANAGER,
      createdBy: ownerA.id,
    });

    // Store A staff
    const staffA = await createTestUser({
      storeId: storeA._id,
      name: "Test Staff A",
      username: `staff_a_${runId}`,
      role: USER_ROLES.STAFF,
      createdBy: ownerA.id,
    });

    // Store B owner
    const ownerB = await createTestUser({
      storeId: storeB._id,
      name: "Test Owner B",
      username: `owner_b_${runId}`,
      role: USER_ROLES.OWNER,
    });

    // Store B staff
    const staffB = await createTestUser({
      storeId: storeB._id,
      name: "Test Staff B",
      username: `staff_b_${runId}`,
      role: USER_ROLES.STAFF,
      createdBy: ownerB.id,
    });

    console.log("Test fixtures created successfully");

    return {
      runId,
      storeIds,
      storeA: {
        id: storeA._id.toString(),
        owner: ownerA,
        manager: managerA,
        staff: staffA,
      },
      storeB: {
        id: storeB._id.toString(),
        owner: ownerB,
        staff: staffB,
      },
    };
  } catch (error) {
    await cleanupTestFixtures({ storeIds });
    throw error;
  }
};

// Remove only records belonging to this test run
export const cleanupTestFixtures = async (
  fixtures
) => {
  assertTestDatabase();

  const storeIds = fixtures?.storeIds;

  if (
    !Array.isArray(storeIds) ||
    storeIds.length !== 2 ||
    !storeIds.every((id) =>
      mongoose.isObjectIdOrHexString(id)
    ) ||
    new Set(storeIds.map(String)).size !== 2
  ) {
    throw new Error(
      "Unsafe cleanup: invalid test store IDs"
    );
  }

  const stores = await Store.find({
    _id: { $in: storeIds },
  }).select("name");

  // Ensure these are integration test stores
  if (
    stores.some(
      (store) =>
        !/^Integration Test Store [AB] [a-f0-9]{12}$/.test(
          store.name
        )
    )
  ) {
    throw new Error(
      "Unsafe cleanup: non-test store detected"
    );
  }

  const usersResult = await User.deleteMany({
    storeId: { $in: storeIds },
  });

  const storesResult = await Store.deleteMany({
    _id: { $in: storeIds },
    name: {
      $regex:
        /^Integration Test Store [AB] [a-f0-9]{12}$/,
    },
  });

  console.log(
    `Test cleanup: ${usersResult.deletedCount} users and ${storesResult.deletedCount} stores removed`
  );
};
