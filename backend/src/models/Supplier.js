
import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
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
      maxlength: 150,
    },

    contactPerson: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    phone: {
      type: String,
      trim: true,
      maxlength: 20,
      default: "",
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
      maxlength: 500,
      default: "",
    },

    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 15,
      default: "",
    },

    outstandingBalancePaise: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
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
      ref: "SupplierTransaction",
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

supplierSchema.index({
  storeId: 1,
  isActive: 1,
  name: 1,
});

supplierSchema.index({
  storeId: 1,
  phone: 1,
});

supplierSchema.index({
  storeId: 1,
  outstandingBalancePaise: -1,
});

const Supplier = mongoose.model(
  "Supplier",
  supplierSchema
);

export default Supplier;
