
import mongoose from "mongoose";

import {
  PRODUCT_TYPES,
  PRODUCT_UNITS,
  BASE_UNITS,
  SELLING_MODES,
} from "../utils/constants.js";

const productSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    nameHindi: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    brand: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    sku: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 50,
      default: "",
    },

    barcode: {
      type: String,
      trim: true,
      maxlength: 50,
      default: "",
    },

    imageUrl: {
      type: String,
      default: "",
    },

    productType: {
      type: String,
      enum: Object.values(PRODUCT_TYPES),
      required: true,
    },

    unit: {
      type: String,
      enum: Object.values(PRODUCT_UNITS),
      required: true,
    },

    baseUnit: {
      type: String,
      enum: Object.values(BASE_UNITS),
      required: true,
    },

    unitMultiplier: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    sellingModes: {
      type: [
        {
          type: String,
          enum: Object.values(SELLING_MODES),
        },
      ],
      required: true,
      validate: {
        validator: (value) => value.length > 0,
        message: "At least one selling mode is required",
      },
    },

    purchasePricePaise: {
      type: Number,
      required: true,
      min: 0,
      validate: Number.isSafeInteger,
    },

    sellingPricePaise: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    mrpPaise: {
      type: Number,
      default: null,
      min: 0,
      validate: {
        validator: (value) =>
          value === null ||
          Number.isSafeInteger(value),
      },
    },

    lowStockThreshold: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    trackInventory: {
      type: Boolean,
      default: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Validate unit conversion and selling modes
productSchema.pre("validate", function () {
  const unitConfig = {
    kg: { baseUnit: "g", multiplier: 1000 },
    g: { baseUnit: "g", multiplier: 1 },
    l: { baseUnit: "ml", multiplier: 1000 },
    ml: { baseUnit: "ml", multiplier: 1 },
    pcs: { baseUnit: "pcs", multiplier: 1 },
    packet: { baseUnit: "pcs", multiplier: 1 },
  };

  const config = unitConfig[this.unit];

  if (!config) return;

  if (this.baseUnit !== config.baseUnit) {
    this.invalidate(
      "baseUnit",
      "Invalid base unit for selected unit"
    );
  }

  if (this.unitMultiplier !== config.multiplier) {
    this.invalidate(
      "unitMultiplier",
      "Invalid unit multiplier"
    );
  }

  const allowedModes = {
    g: ["weight", "amount"],
    ml: ["volume", "amount"],
    pcs: ["quantity"],
  };

  const modes = allowedModes[config.baseUnit];

  if (
    this.sellingModes?.some(
      (mode) => !modes.includes(mode)
    )
  ) {
    this.invalidate(
      "sellingModes",
      "Invalid selling mode for selected unit"
    );
  }

  if (
    this.productType === PRODUCT_TYPES.PACKAGED &&
    config.baseUnit !== BASE_UNITS.PIECE
  ) {
    this.invalidate(
      "unit",
      "Packaged products must use pieces or packets"
    );
  }

  if (
    this.productType === PRODUCT_TYPES.LOOSE &&
    config.baseUnit === BASE_UNITS.PIECE
  ) {
    this.invalidate(
      "unit",
      "Loose products must use weight or volume"
    );
  }

  if (
    this.mrpPaise !== null &&
    this.mrpPaise !== undefined &&
    this.sellingPricePaise > this.mrpPaise
  ) {
    this.invalidate(
      "sellingPricePaise",
      "Selling price cannot exceed MRP"
    );
  }
});

// Product listing
productSchema.index({
  storeId: 1,
  isActive: 1,
  categoryId: 1,
});

// Product name lookup
productSchema.index({
  storeId: 1,
  name: 1,
});

// Unique barcode when provided
productSchema.index(
  {
    storeId: 1,
    barcode: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      barcode: { $gt: "" },
    },
  }
);

// Unique SKU when provided
productSchema.index(
  {
    storeId: 1,
    sku: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      sku: { $gt: "" },
    },
  }
);

const Product = mongoose.model(
  "Product",
  productSchema
);

export default Product;
