
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import {
  USER_ROLES,
  USER_STATUS,
  LANGUAGES,
} from "../utils/constants.js";

const userSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9._-]+$/,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    profilePicture: {
      type: String,
      default: "",
      maxlength: 136559,
      select: false,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
      validate: {
        validator: (value) =>
          Buffer.byteLength(value, "utf8") <= 72,
        message: "Password must not exceed 72 bytes",
      },
    },

    role: {
      type: String,
      enum: Object.values(USER_ROLES),
      default: USER_ROLES.STAFF,
    },

    status: {
      type: String,
      enum: Object.values(USER_STATUS),
      default: USER_STATUS.ACTIVE,
    },

    preferredLanguage: {
      type: String,
      enum: Object.values(LANGUAGES),
      default: LANGUAGES.ENGLISH,
    },

    permissions: {
      canManageProducts: {
        type: Boolean,
        default: false,
      },

      canManageInventory: {
        type: Boolean,
        default: false,
      },

      canManageKhata: {
        type: Boolean,
        default: false,
      },

      canViewProfit: {
        type: Boolean,
        default: false,
      },

      canManageExpenses: {
        type: Boolean,
        default: false,
      },

      canCancelBills: {
        type: Boolean,
        default: false,
      },
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Token version must be a safe integer",
      },
    },
  },
  {
    timestamps: true,

    toJSON: {
      transform: (doc, ret) => {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Unique username across the application
userSchema.index(
  { username: 1 },
  { unique: true }
);

// Efficient store and employee queries
userSchema.index({
  storeId: 1,
  role: 1,
  status: 1,
});

// Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const saltRounds = Number(
    process.env.BCRYPT_SALT_ROUNDS || 12
  );

  this.password = await bcrypt.hash(
    this.password,
    saltRounds
  );

  if (!this.isNew) {
    this.passwordChangedAt = new Date();
  }
});

// Compare login password
userSchema.methods.comparePassword =
  async function (enteredPassword) {
    return bcrypt.compare(
      enteredPassword,
      this.password
    );
  };

const User = mongoose.model("User", userSchema);

export default User;
