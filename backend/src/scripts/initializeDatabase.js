
import "dotenv/config";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import validateEnv from "../config/env.js";
import { models } from "../models/index.js";

const initializeDatabase = async () => {
  try {
    validateEnv();

    await connectDB();

    console.log("\nInitializing ApnaStore database");
    console.log("====================================");

    for (const model of models) {
      try {
        await model.createCollection();
      } catch (error) {
        // Ignore only NamespaceExists
        if (error.code !== 48) {
          throw error;
        }
      }

      await model.createIndexes();

      const indexes =
        await model.collection.indexes();

      console.log(
        `[OK] ${model.modelName.padEnd(24)} ` +
        `${indexes.length} indexes`
      );
    }

    console.log("====================================");
    console.log(
      `Total models initialized: ${models.length}`
    );

    console.log(
      "Database initialization completed successfully"
    );
  } catch (error) {
    console.error(
      "Database initialization failed:",
      error.message.replace(
        /mongodb(?:\+srv)?:\/\/[^\s]+/gi,
        "[REDACTED_URI]"
      )
    );

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

initializeDatabase();
