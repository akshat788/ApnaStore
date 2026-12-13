
import mongoose from "mongoose";

import {
  PAYMENT_METHODS,
  RECEIPT_FORMATS,
  COSTING_METHODS,
} from "../utils/constants.js";

const settingsSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    billing: {
      allowDiscounts: {
        type: Boolean,
        default: true,
      },

      maxDiscountPercentage: {
        type: Number,
        default: 100,
        min: 0,
        max: 100,
      },

      allowCreditSales: {
        type: Boolean,
        default: true,
      },

      allowMixedPayments: {
        type: Boolean,
        default: true,
      },

      defaultPaymentMethod: {
        type: String,
        enum: [
          PAYMENT_METHODS.CASH,
          PAYMENT_METHODS.UPI,
        ],
        default: PAYMENT_METHODS.CASH,
      },

      requireCustomerForEveryBill: {
        type: Boolean,
        default: false,
      },

      allowBillCancellation: {
        type: Boolean,
        default: true,
      },
    },

    inventory: {
      enableLowStockAlerts: {
        type: Boolean,
        default: true,
      },

      costingMethod: {
        type: String,
        enum: Object.values(COSTING_METHODS),
        default:
          COSTING_METHODS.WEIGHTED_AVERAGE,
      },

      autoUpdatePurchasePrice: {
        type: Boolean,
        default: true,
      },

      autoUpdateSellingPrice: {
        type: Boolean,
        default: false,
      },
    },

    receipt: {
      format: {
        type: String,
        enum: Object.values(RECEIPT_FORMATS),
        default: RECEIPT_FORMATS.A4,
      },

      showLogo: {
        type: Boolean,
        default: true,
      },

      showStoreAddress: {
        type: Boolean,
        default: true,
      },

      showStorePhone: {
        type: Boolean,
        default: true,
      },

      showCustomerName: {
        type: Boolean,
        default: true,
      },

      showCustomerPhone: {
        type: Boolean,
        default: false,
      },

      showBilledBy: {
        type: Boolean,
        default: true,
      },

      showPaymentDetails: {
        type: Boolean,
        default: true,
      },

      showOutstandingBalance: {
        type: Boolean,
        default: true,
      },
    },

    offline: {
      enableOfflineBilling: {
        type: Boolean,
        default: true,
      },

      enableAutoSync: {
        type: Boolean,
        default: true,
      },

      syncIntervalSeconds: {
        type: Number,
        default: 60,
        min: 15,
        max: 600,
        validate: Number.isSafeInteger,
      },
    },

    notifications: {
      lowStockAlerts: {
        type: Boolean,
        default: true,
      },

      outOfStockAlerts: {
        type: Boolean,
        default: true,
      },

      creditLimitAlerts: {
        type: Boolean,
        default: true,
      },

      syncFailureAlerts: {
        type: Boolean,
        default: true,
      },
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    version: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },
  },
  {
    timestamps: true,
  }
);

// Only one settings document per store
settingsSchema.index(
  {
    storeId: 1,
  },
  {
    unique: true,
  }
);

const Settings = mongoose.model(
  "Settings",
  settingsSchema
);

export default Settings;
