
import mongoose from "mongoose";

import {
  PRODUCT_UNITS,
  BASE_UNITS,
  PAYMENT_METHODS,
  PAYMENT_STATUS,
  PURCHASE_STATUS,
  SALE_SOURCES,
} from "../utils/constants.js";

const integerValidator = Number.isSafeInteger;

const purchaseItemSchema = new mongoose.Schema(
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

    quantity: {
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
      min: 0,
      validate: integerValidator,
    },
  },
  {
    _id: true,
  }
);

const purchasePaymentSchema = new mongoose.Schema(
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

    paymentReference: {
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

const purchaseSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },

    supplierName: {
      type: String,
      required: true,
      trim: true,
    },

    purchaseNumber: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
      maxlength: 50,
    },

    supplierInvoiceNumber: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    operationId: {
      type: String,
      required: true,
      trim: true,
      immutable: true,
      maxlength: 150,
    },

    items: {
      type: [purchaseItemSchema],
      required: true,
      validate: {
        validator: (items) =>
          Array.isArray(items) &&
          items.length > 0,
        message:
          "Purchase must contain at least one product",
      },
    },

    subtotalPaise: {
      type: Number,
      required: true,
      min: 0,
      validate: integerValidator,
    },

    discountPaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: integerValidator,
    },

    additionalChargesPaise: {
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

    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHODS),
      required: true,
    },

    payment: {
      type: purchasePaymentSchema,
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
      enum: Object.values(PURCHASE_STATUS),
      default: PURCHASE_STATUS.COMPLETED,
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

    purchasedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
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

// Validate purchase item calculations
purchaseItemSchema.pre("validate", function () {
  const config = {
    kg: ["g", 1000],
    g: ["g", 1],
    l: ["ml", 1000],
    ml: ["ml", 1],
    pcs: ["pcs", 1],
    packet: ["pcs", 1],
  }[this.unit];

  if (!config) return;

  if (
    this.baseUnit !== config[0] ||
    this.unitMultiplier !== config[1]
  ) {
    this.invalidate(
      "unitMultiplier",
      "Invalid unit configuration"
    );
  }

  if (
    !Number.isSafeInteger(this.quantity) ||
    !Number.isSafeInteger(this.purchasePricePaise)
  ) return;

  const numerator =
    BigInt(this.quantity) *
    BigInt(this.purchasePricePaise);

  const divisor = BigInt(config[1]);

  const expected =
    (numerator + divisor / 2n) / divisor;

  if (
    expected > BigInt(Number.MAX_SAFE_INTEGER) ||
    this.lineTotalPaise !== Number(expected)
  ) {
    this.invalidate(
      "lineTotalPaise",
      "Invalid purchase item total"
    );
  }
});

// Validate purchase totals and payments
purchaseSchema.pre("validate", function () {
  if (!this.items?.length) return;

  const subtotal = this.items.reduce(
    (sum, item) => sum + item.lineTotalPaise,
    0
  );

  if (
    !Number.isSafeInteger(subtotal) ||
    this.subtotalPaise !== subtotal
  ) {
    this.invalidate(
      "subtotalPaise",
      "Invalid purchase subtotal"
    );
  }

  if (this.discountPaise > subtotal) {
    this.invalidate(
      "discountPaise",
      "Discount cannot exceed subtotal"
    );
  }

  const total =
    subtotal -
    this.discountPaise +
    this.additionalChargesPaise;

  if (
    !Number.isSafeInteger(total) ||
    this.totalPaise !== total
  ) {
    this.invalidate(
      "totalPaise",
      "Invalid purchase total"
    );
  }

  const cash = this.payment?.cashPaise ?? 0;
  const upi = this.payment?.upiPaise ?? 0;
  const credit = this.payment?.creditPaise ?? 0;

  const paid = cash + upi;

  if (
    !Number.isSafeInteger(paid + credit) ||
    paid + credit !== total
  ) {
    this.invalidate(
      "payment",
      "Payment breakdown must match total"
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

  if (
    this.status === PURCHASE_STATUS.CANCELLED &&
    (
      !this.cancelledAt ||
      !this.cancelledBy ||
      !this.cancellationReason?.trim()
    )
  ) {
    this.invalidate(
      "status",
      "Cancellation details are required"
    );
  }
});

purchaseSchema.index(
  { storeId: 1, purchaseNumber: 1 },
  { unique: true }
);

purchaseSchema.index(
  { storeId: 1, operationId: 1 },
  { unique: true }
);

purchaseSchema.index({
  storeId: 1,
  supplierId: 1,
  purchasedAt: -1,
});

purchaseSchema.index({
  storeId: 1,
  status: 1,
  purchasedAt: -1,
});

purchaseSchema.index({
  storeId: 1,
  "items.productId": 1,
  purchasedAt: -1,
});

const Purchase = mongoose.model(
  "Purchase",
  purchaseSchema
);

export default Purchase;
