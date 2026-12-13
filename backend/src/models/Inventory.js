
import mongoose from "mongoose";

import {
  BASE_UNITS,
} from "../utils/constants.js";

const inventorySchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      immutable: true,
    },

    baseUnit: {
      type: String,
      enum: Object.values(BASE_UNITS),
      required: true,
      immutable: true,
    },

    currentStock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    averageCostPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    lastRestockedAt: {
      type: Date,
      default: null,
    },

    lastSoldAt: {
      type: Date,
      default: null,
    },

    lastStockCountAt: {
      type: Date,
      default: null,
    },

    lastTransactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InventoryTransaction",
      default: null,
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

// Only one inventory record per product per store
inventorySchema.index(
  {
    storeId: 1,
    productId: 1,
  },
  {
    unique: true,
  }
);

// Efficient stock queries
inventorySchema.index({
  storeId: 1,
  currentStock: 1,
});

const Inventory = mongoose.model(
  "Inventory",
  inventorySchema
);

export default Inventory;
