
import mongoose from "mongoose";

import {
  BASE_UNITS,
  PRODUCT_UNITS,
  SELLING_MODES,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  SALE_STATUS,
  SALE_SOURCES,
} from "../utils/constants.js";

const integerValidator = Number.isSafeInteger;

// Individual bill item
const saleItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    productName: {
      type: String,
      required: true,
      trim: true,
    },

    productNameHindi: {
      type: String,
      default: "",
    },

    barcode: {
      type: String,
      default: "",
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
      validate: integerValidator,
    },

    sellingMode: {
      type: String,
      enum: Object.values(SELLING_MODES),
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
      validate: integerValidator,
    },

    sellingPricePaise: {
      type: Number,
      required: true,
      min: 1,
      validate: integerValidator,
    },

    purchasePricePaise: {
      type: Number,
      required: true,
      min: 0,
      validate: integerValidator,
    },

    lineTotalPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: integerValidator,
    },

    lineCostPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: integerValidator,
    },
  },
  {
    _id: true,
  }
);

// Payment breakdown
const paymentSchema = new mongoose.Schema(
  {
    cashPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: integerValidator,
    },

    upiPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: integerValidator,
    },

    creditPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: integerValidator,
    },

    upiReference: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
  },
  {
    _id: false,
  }
);

// Main sale schema
const saleSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    billNumber: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
      maxlength: 50,
    },

    operationId: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
      maxlength: 150,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      default: null,
    },

    customerName: {
      type: String,
      trim: true,
      default: "",
    },

    customerPhone: {
      type: String,
      trim: true,
      default: "",
    },

    items: {
      type: [saleItemSchema],
      required: true,
      validate: {
        validator: (items) =>
          Array.isArray(items) &&
          items.length > 0,
        message:
          "A bill must contain at least one item",
      },
    },

    subtotalPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: integerValidator,
    },

    discountPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: integerValidator,
    },

    totalPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: integerValidator,
    },

    totalCostPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: integerValidator,
    },

    profitPaise: {
      type: Number,
      required: true,
      validate: integerValidator,
    },

    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHODS),
      required: true,
    },

    payment: {
      type: paymentSchema,
      required: true,
      default: () => ({}),
    },

    paidAmountPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: integerValidator,
    },

    dueAmountPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: integerValidator,
    },

    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      required: true,
    },

    status: {
      type: String,
      enum: Object.values(SALE_STATUS),
      default: SALE_STATUS.COMPLETED,
    },

    source: {
      type: String,
      enum: Object.values(SALE_SOURCES),
      default: SALE_SOURCES.ONLINE,
    },

    deviceId: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    billedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    billedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },

    cancelledAt: {
      type: Date,
      default: null,
    },

    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    cancellationReason: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Validate bill calculations
saleSchema.pre("validate", function () {
  if (!this.items?.length) return;

  const subtotal = this.items.reduce(
    (sum, item) => sum + item.lineTotalPaise,
    0
  );

  const totalCost = this.items.reduce(
    (sum, item) => sum + item.lineCostPaise,
    0
  );

  if (this.subtotalPaise !== subtotal) {
    this.invalidate(
      "subtotalPaise",
      "Subtotal does not match bill items"
    );
  }

  if (this.discountPaise > subtotal) {
    this.invalidate(
      "discountPaise",
      "Discount cannot exceed subtotal"
    );
  }

  const total = subtotal - this.discountPaise;

  if (this.totalPaise !== total) {
    this.invalidate(
      "totalPaise",
      "Invalid bill total"
    );
  }

  if (this.totalCostPaise !== totalCost) {
    this.invalidate(
      "totalCostPaise",
      "Invalid total purchase cost"
    );
  }

  if (this.profitPaise !== total - totalCost) {
    this.invalidate(
      "profitPaise",
      "Invalid profit calculation"
    );
  }

  const cash = this.payment?.cashPaise ?? 0;
  const upi = this.payment?.upiPaise ?? 0;
  const credit = this.payment?.creditPaise ?? 0;

  const paid = cash + upi;

  if (paid + credit !== total) {
    this.invalidate(
      "payment",
      "Payment breakdown must match bill total"
    );
  }

  if (this.paidAmountPaise !== paid) {
    this.invalidate(
      "paidAmountPaise",
      "Invalid paid amount"
    );
  }

  if (this.dueAmountPaise !== credit) {
    this.invalidate(
      "dueAmountPaise",
      "Invalid outstanding amount"
    );
  }

  if (credit > 0 && !this.customerId) {
    this.invalidate(
      "customerId",
      "Customer is required for credit sales"
    );
  }

  const expectedStatus =
    credit === 0
      ? PAYMENT_STATUS.PAID
      : paid === 0
        ? PAYMENT_STATUS.UNPAID
        : PAYMENT_STATUS.PARTIAL;

  if (this.paymentStatus !== expectedStatus) {
    this.invalidate(
      "paymentStatus",
      "Invalid payment status"
    );
  }

  const activeMethods = [
    cash > 0,
    upi > 0,
    credit > 0,
  ].filter(Boolean).length;

  const expectedMethod =
    activeMethods > 1
      ? PAYMENT_METHODS.MIXED
      : credit > 0
        ? PAYMENT_METHODS.CREDIT
        : upi > 0
          ? PAYMENT_METHODS.UPI
          : PAYMENT_METHODS.CASH;

  if (this.paymentMethod !== expectedMethod) {
    this.invalidate(
      "paymentMethod",
      "Invalid payment method"
    );
  }

  if (this.status === SALE_STATUS.CANCELLED) {
    if (
      !this.cancelledAt ||
      !this.cancelledBy ||
      !this.cancellationReason?.trim()
    ) {
      this.invalidate(
        "status",
        "Cancellation details are required"
      );
    }
  }
});

// Unique bill number per store
saleSchema.index(
  {
    storeId: 1,
    billNumber: 1,
  },
  {
    unique: true,
  }
);

// Prevent duplicate offline sales
saleSchema.index(
  {
    storeId: 1,
    operationId: 1,
  },
  {
    unique: true,
  }
);

// Sales reports
saleSchema.index({
  storeId: 1,
  status: 1,
  billedAt: -1,
});

// Customer purchase history
saleSchema.index({
  storeId: 1,
  customerId: 1,
  billedAt: -1,
});

// Employee sales history
saleSchema.index({
  storeId: 1,
  billedBy: 1,
  billedAt: -1,
});

// Product sales history
saleSchema.index({
  storeId: 1,
  "items.productId": 1,
  billedAt: -1,
});

const Sale = mongoose.model(
  "Sale",
  saleSchema
);

export default Sale;
