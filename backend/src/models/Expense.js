
import mongoose from "mongoose";

import {
  EXPENSE_PAYMENT_METHODS,
  EXPENSE_STATUS,
  SALE_SOURCES,
} from "../utils/constants.js";

const expenseSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ExpenseCategory",
      required: true,
    },

    categoryName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    amountPaise: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },

    paymentMethod: {
      type: String,
      enum: Object.values(
        EXPENSE_PAYMENT_METHODS
      ),
      required: true,
    },

    paymentReference: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    paidTo: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },

    receiptUrl: {
      type: String,
      default: "",
    },

    expenseDate: {
      type: Date,
      required: true,
      default: Date.now,
    },

    operationId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
      immutable: true,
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

    status: {
      type: String,
      enum: Object.values(EXPENSE_STATUS),
      default: EXPENSE_STATUS.RECORDED,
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

// Validate expense cancellation
expenseSchema.pre("validate", function () {
  if (this.status === EXPENSE_STATUS.CANCELLED) {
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

// Prevent duplicate offline expense entries
expenseSchema.index(
  {
    storeId: 1,
    operationId: 1,
  },
  {
    unique: true,
  }
);

// Daily and monthly expense reports
expenseSchema.index({
  storeId: 1,
  status: 1,
  expenseDate: -1,
});

// Category-wise expense reports
expenseSchema.index({
  storeId: 1,
  categoryId: 1,
  expenseDate: -1,
});

// Employee expense history
expenseSchema.index({
  storeId: 1,
  createdBy: 1,
  expenseDate: -1,
});

const Expense = mongoose.model(
  "Expense",
  expenseSchema
);

export default Expense;
