
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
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
      match: /^(\+91)?[6-9]\d{9}$|^$/,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    address: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
    },

    outstandingBalancePaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
    },

    creditLimitPaise: {
      type: Number,
      default: null,
      min: 0,
      validate: {
        validator: (value) =>
          value === null ||
          Number.isSafeInteger(value),
      },
    },

    isCreditAllowed: {
      type: Boolean,
      default: true,
    },

    lastPurchaseAt: {
      type: Date,
      default: null,
    },

    lastPaymentAt: {
      type: Date,
      default: null,
    },

    lastTransactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "KhataTransaction",
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    version: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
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

// Normalize Indian mobile numbers
customerSchema.pre("validate", function () {
  if (this.phone) {
    this.phone = this.phone
      .replace(/[\s-]/g, "")
      .replace(/^\+91/, "");
  }
});

// Customer name lookup
customerSchema.index({
  storeId: 1,
  name: 1,
});

// Phone number lookup
customerSchema.index({
  storeId: 1,
  phone: 1,
});

// Outstanding khata queries
customerSchema.index({
  storeId: 1,
  outstandingBalancePaise: -1,
});

// Active customer listing
customerSchema.index({
  storeId: 1,
  isActive: 1,
  name: 1,
});

const Customer = mongoose.model(
  "Customer",
  customerSchema
);

export default Customer;
