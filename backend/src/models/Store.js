
import mongoose from "mongoose";

import {
  CURRENCY,
  TIMEZONE,
  LANGUAGES,
} from "../utils/constants.js";

const storeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    nameHindi: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      default: "",
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    address: {
      street: {
        type: String,
        trim: true,
        default: "",
      },

      city: {
        type: String,
        trim: true,
        default: "",
      },

      state: {
        type: String,
        trim: true,
        default: "",
      },

      pincode: {
        type: String,
        trim: true,
        default: "",
      },

      country: {
        type: String,
        default: "India",
      },
    },

    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },

    logoUrl: {
      type: String,
      default: "",
    },

    currency: {
      type: String,
      default: CURRENCY,
      enum: [CURRENCY],
    },

    timezone: {
      type: String,
      default: TIMEZONE,
    },

    defaultLanguage: {
      type: String,
      enum: Object.values(LANGUAGES),
      default: LANGUAGES.ENGLISH,
    },

    billPrefix: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 10,
      default: "AS",
    },

    receiptFooter: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "Thank you for shopping with us!",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Store = mongoose.model("Store", storeSchema);

export default Store;
