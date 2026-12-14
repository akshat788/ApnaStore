
import "dotenv/config";
import mongoose from "mongoose";

import {
  input,
  password,
  select,
  confirm,
} from "@inquirer/prompts";

import connectDB from "../config/db.js";
import validateEnv from "../config/env.js";

import {
  Store,
  User,
  Settings,
  ExpenseCategory,
  Counter,
  models,
} from "../models/index.js";

import {
  USER_ROLES,
  USER_STATUS,
  LANGUAGES,
  COUNTER_TYPES,
} from "../utils/constants.js";

const defaultExpenseCategories = [
  {
    name: "Electricity",
    nameHindi: "बिजली",
  },
  {
    name: "Rent",
    nameHindi: "किराया",
  },
  {
    name: "Employee Salaries",
    nameHindi: "कर्मचारी वेतन",
  },
  {
    name: "Transportation",
    nameHindi: "परिवहन",
  },
  {
    name: "Maintenance",
    nameHindi: "रखरखाव",
  },
  {
    name: "Packaging",
    nameHindi: "पैकेजिंग",
  },
  {
    name: "Internet and Phone",
    nameHindi: "इंटरनेट और फोन",
  },
  {
    name: "Other Expenses",
    nameHindi: "अन्य खर्च",
  },
];

const validatePassword = (value) => {
  if (value.length < 12) {
    return "Password must contain at least 12 characters";
  }

  if (Buffer.byteLength(value, "utf8") > 72) {
    return "Password cannot exceed 72 bytes";
  }

  return true;
};

const initializeOwner = async () => {
  let session;

  try {
    validateEnv();

    await connectDB();

    console.log("\n====================================");
    console.log("     ApnaStore Initial Setup");
    console.log("====================================\n");

    // Ensure required collections and indexes exist
    for (const model of models) {
      await model.init();
    }

    const existingStore = await Store.exists({});
    const existingUser = await User.exists({});

    if (existingStore || existingUser) {
      console.log(
        "A store or user account already exists."
      );

      console.log(
        "Initialization stopped to prevent duplicate setup."
      );

      return;
    }

    // Collect store information
    const storeName = await input({
      message: "Enter your shop name:",
      default: "ApnaStore",
      validate: (value) =>
        value.trim().length > 0 &&
        value.trim().length <= 100
          ? true
          : "Enter a valid shop name",
    });

    const storeNameHindi = await input({
      message: "Shop name in Hindi (optional):",
    });

    const storePhone = await input({
      message: "Shop phone number (optional):",
      validate: (value) =>
        !value.trim() ||
        /^[6-9]\d{9}$/.test(value.trim())
          ? true
          : "Enter a valid 10-digit mobile number",
    });

    const street = await input({
      message: "Shop address (optional):",
    });

    const city = await input({
      message: "City (optional):",
    });

    const state = await input({
      message: "State (optional):",
    });

    const pincode = await input({
      message: "PIN code (optional):",
      validate: (value) =>
        !value.trim() ||
        /^[1-9]\d{5}$/.test(value.trim())
          ? true
          : "Enter a valid 6-digit PIN code",
    });

    const language = await select({
      message: "Select default language:",
      choices: [
        {
          name: "English",
          value: LANGUAGES.ENGLISH,
        },
        {
          name: "Hindi (हिंदी)",
          value: LANGUAGES.HINDI,
        },
      ],
    });

    // Collect owner information
    const ownerName = await input({
      message: "Enter owner's full name:",
      validate: (value) =>
        value.trim().length > 0 &&
        value.trim().length <= 100
          ? true
          : "Enter a valid name",
    });

    const username = (
      await input({
        message: "Create owner username:",
        default: "owner",
        validate: (value) =>
          /^[a-z0-9._-]{3,30}$/.test(
            value.trim().toLowerCase()
          )
            ? true
            : "Use 3-30 letters, numbers, dots, underscores or hyphens",
      })
    ).trim().toLowerCase();

    const ownerPassword = await password({
      message: "Create owner password:",
      mask: "*",
      validate: validatePassword,
    });

    await password({
      message: "Confirm owner password:",
      mask: "*",
      validate: (value) =>
        value === ownerPassword
          ? true
          : "Passwords do not match",
    });

    console.log("\nSetup Summary");
    console.log("------------------------------------");
    console.log(`Store    : ${storeName}`);
    console.log(`Owner    : ${ownerName}`);
    console.log(`Username : ${username}`);
    console.log(`Language : ${language}`);
    console.log("------------------------------------\n");

    const approved = await confirm({
      message: "Create store and owner account?",
      default: true,
    });

    if (!approved) {
      console.log("Setup cancelled.");
      return;
    }

    session = await mongoose.startSession();

    // Fixed ID reserved for the first store.
    // Prevents simultaneous initialization
    // from creating two initial stores.
    const initialStoreId =
      new mongoose.Types.ObjectId(
        "000000000000000000000001"
      );

    await session.withTransaction(async () => {
      const storeExists = await Store.exists({})
        .session(session);

      const userExists = await User.exists({})
        .session(session);

      if (storeExists || userExists) {
        throw new Error(
          "Store initialization already completed"
        );
      }

      // Create store
      const [store] = await Store.create(
        [
          {
            _id: initialStoreId,
            name: storeName.trim(),
            nameHindi: storeNameHindi.trim(),
            phone: storePhone.trim(),

            address: {
              street: street.trim(),
              city: city.trim(),
              state: state.trim(),
              pincode: pincode.trim(),
              country: "India",
            },

            defaultLanguage: language,
            billPrefix: "AS",
            isActive: true,
          },
        ],
        { session }
      );

      // Create owner account
      const [owner] = await User.create(
        [
          {
            storeId: store._id,
            name: ownerName.trim(),
            username,
            password: ownerPassword,
            role: USER_ROLES.OWNER,
            status: USER_STATUS.ACTIVE,
            preferredLanguage: language,

            permissions: {
              canManageProducts: true,
              canManageInventory: true,
              canManageKhata: true,
              canViewProfit: true,
              canManageExpenses: true,
              canCancelBills: true,
            },
          },
        ],
        { session }
      );

      // Initialize application settings
      await Settings.create(
        [
          {
            storeId: store._id,
            updatedBy: owner._id,
          },
        ],
        { session }
      );

      // Initialize expense categories
      await ExpenseCategory.create(
        defaultExpenseCategories.map(
          (category) => ({
            ...category,
            storeId: store._id,
            createdBy: owner._id,
          })
        ),
        {
          session,
          ordered: true,
        }
      );

      // Initialize sales and purchase counters
      await Counter.create(
        [
          {
            storeId: store._id,
            counterType: COUNTER_TYPES.SALE,
            sequence: 0,
          },
          {
            storeId: store._id,
            counterType: COUNTER_TYPES.PURCHASE,
            sequence: 0,
          },
        ],
        {
          session,
          ordered: true,
        }
      );
    });

    console.log("\n====================================");
    console.log("  ApnaStore Setup Successful");
    console.log("====================================");
    console.log("[OK] Store created");
    console.log("[OK] Owner account created");
    console.log("[OK] Default settings initialized");
    console.log("[OK] Expense categories created");
    console.log("[OK] Bill counters initialized");
    console.log("------------------------------------");
    console.log(`Username : ${username}`);
    console.log("Role     : Owner");
    console.log("Status   : Active");
    console.log("====================================");

  } catch (error) {
    if (error.name === "ExitPromptError") {
      console.log("\nSetup cancelled.");
    } else {
      // Avoid printing potentially sensitive
      // validation values or connection strings.
      console.error(
        "\nOwner initialization failed:",
        error.name
      );

      if (error.code) {
        console.error("Error code:", error.code);
      }

      process.exitCode = 1;
    }
  } finally {
    if (session) {
      await session.endSession();
    }

    await mongoose.disconnect();
  }
};

initializeOwner();
