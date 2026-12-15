
import mongoose from "mongoose";
import dns from "node:dns";
import dnsPromises from "node:dns/promises";

const TEST_DATABASE_NAME = "apnastore_test";

// Verify that the environment is safe for testing
export const assertTestEnvironment = () => {
  if (process.env.NODE_ENV !== "test") {
    throw new Error(
      "Unsafe environment: NODE_ENV must be test"
    );
  }

  if (process.env.DB_NAME !== TEST_DATABASE_NAME) {
    throw new Error(
      "Unsafe database: DB_NAME must be apnastore_test"
    );
  }

  if (!process.env.MONGODB_URI) {
    throw new Error(
      "Test MongoDB URI is missing"
    );
  }

  const uri = new URL(process.env.MONGODB_URI);

  if (uri.username !== "apnastore_test_user") {
    throw new Error(
      "Unsafe credentials: dedicated test user required"
    );
  }

  if (
    !/^[a-f0-9]{128}$/i.test(
      process.env.JWT_SECRET || ""
    )
  ) {
    throw new Error(
      "Invalid test JWT secret"
    );
  }
};

// Verify the actual connected database
export const assertTestDatabase = () => {
  assertTestEnvironment();

  if (mongoose.connection.readyState !== 1) {
    throw new Error(
      "Test database is not connected"
    );
  }

  if (
    mongoose.connection.name !== TEST_DATABASE_NAME
  ) {
    throw new Error(
      "Unsafe operation: incorrect database connection"
    );
  }
};

// Connect to the isolated test database
export const connectTestDatabase = async () => {
  assertTestEnvironment();

  if (mongoose.connection.readyState === 1) {
    assertTestDatabase();
    return mongoose.connection;
  }

  dns.setServers(["8.8.8.8", "1.1.1.1"]);
  dnsPromises.setServers(["8.8.8.8", "1.1.1.1"]);

  try {
    await mongoose.connect(
      process.env.MONGODB_URI,
      {
        dbName: TEST_DATABASE_NAME,
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 20000,
        maxPoolSize: 5,
      }
    );

    assertTestDatabase();

    await mongoose.connection.db.command({
      ping: 1,
    });

    console.log(
      "Test database connected:",
      mongoose.connection.name
    );

    return mongoose.connection;
  } catch (error) {
    await mongoose.disconnect();
    throw error;
  }
};

// Disconnect after testing
export const disconnectTestDatabase = async () => {
  await mongoose.disconnect();

  console.log("Test database disconnected");
};
