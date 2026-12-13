
import mongoose from "mongoose";

import {
  SUPPLIER_TRANSACTION_TYPES,
  SUPPLIER_BALANCE_DIRECTIONS,
  KHATA_PAYMENT_METHODS,
} from "../utils/constants.js";

const supplierTransactionSchema =
  new mongoose.Schema(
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
        immutable: true,
      },

      transactionType: {
        type: String,
        enum: Object.values(
          SUPPLIER_TRANSACTION_TYPES
        ),
        required: true,
      },

      direction: {
        type: String,
        enum: Object.values(
          SUPPLIER_BALANCE_DIRECTIONS
        ),
        required: true,
      },

      amountPaise: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isSafeInteger,
      },

      previousBalancePaise: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger,
      },

      newBalancePaise: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger,
      },

      paymentMethod: {
        type: String,
        enum: [
          ...Object.values(KHATA_PAYMENT_METHODS),
          null,
        ],
        default: null,
      },

      cashPaise: {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isSafeInteger,
      },

      upiPaise: {
        type: Number,
        default: 0,
        min: 0,
        validate: Number.isSafeInteger,
      },

      paymentReference: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "",
      },

      purchaseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Purchase",
        default: null,
      },

      operationId: {
        type: String,
        required: true,
        trim: true,
        maxlength: 150,
        immutable: true,
      },

      notes: {
        type: String,
        trim: true,
        maxlength: 500,
        default: "",
      },

      performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      occurredAt: {
        type: Date,
        required: true,
        default: Date.now,
      },
    },
    {
      timestamps: {
        createdAt: true,
        updatedAt: false,
      },
    }
  );

supplierTransactionSchema.pre(
  "validate",
  function () {
    const increaseTypes = [
      SUPPLIER_TRANSACTION_TYPES.OPENING_BALANCE,
      SUPPLIER_TRANSACTION_TYPES.CREDIT_PURCHASE,
      SUPPLIER_TRANSACTION_TYPES.ADJUSTMENT_IN,
    ];

    const expectedDirection =
      increaseTypes.includes(this.transactionType)
        ? SUPPLIER_BALANCE_DIRECTIONS.INCREASE
        : SUPPLIER_BALANCE_DIRECTIONS.DECREASE;

    if (this.direction !== expectedDirection) {
      this.invalidate(
        "direction",
        "Invalid supplier balance direction"
      );
    }

    const expectedBalance =
      this.direction ===
      SUPPLIER_BALANCE_DIRECTIONS.INCREASE
        ? this.previousBalancePaise +
          this.amountPaise
        : this.previousBalancePaise -
          this.amountPaise;

    if (
      expectedBalance < 0 ||
      !Number.isSafeInteger(expectedBalance)
    ) {
      this.invalidate(
        "amountPaise",
        "Invalid supplier balance"
      );
    }

    if (
      this.newBalancePaise !== expectedBalance
    ) {
      this.invalidate(
        "newBalancePaise",
        "Balance does not match transaction"
      );
    }

    if (
      this.transactionType ===
      SUPPLIER_TRANSACTION_TYPES.REPAYMENT
    ) {
      if (
        this.cashPaise + this.upiPaise !==
        this.amountPaise
      ) {
        this.invalidate(
          "amountPaise",
          "Invalid repayment breakdown"
        );
      }

      const expectedMethod =
        this.cashPaise > 0 && this.upiPaise > 0
          ? KHATA_PAYMENT_METHODS.MIXED
          : this.upiPaise > 0
            ? KHATA_PAYMENT_METHODS.UPI
            : KHATA_PAYMENT_METHODS.CASH;

      if (this.paymentMethod !== expectedMethod) {
        this.invalidate(
          "paymentMethod",
          "Invalid repayment method"
        );
      }
    } else if (
      this.paymentMethod !== null ||
      this.cashPaise !== 0 ||
      this.upiPaise !== 0
    ) {
      this.invalidate(
        "paymentMethod",
        "Payment details are only allowed for repayments"
      );
    }

    const purchaseTypes = [
      SUPPLIER_TRANSACTION_TYPES.CREDIT_PURCHASE,
      SUPPLIER_TRANSACTION_TYPES.PURCHASE_RETURN,
      SUPPLIER_TRANSACTION_TYPES.PURCHASE_CANCELLATION,
    ];

    if (
      purchaseTypes.includes(this.transactionType) &&
      !this.purchaseId
    ) {
      this.invalidate(
        "purchaseId",
        "Purchase reference is required"
      );
    }
  }
);

supplierTransactionSchema.index(
  { storeId: 1, operationId: 1 },
  { unique: true }
);

supplierTransactionSchema.index({
  storeId: 1,
  supplierId: 1,
  createdAt: -1,
});

supplierTransactionSchema.index({
  storeId: 1,
  purchaseId: 1,
});

const SupplierTransaction = mongoose.model(
  "SupplierTransaction",
  supplierTransactionSchema
);

export default SupplierTransaction;
