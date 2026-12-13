
import mongoose from "mongoose";

import {
  KHATA_TRANSACTION_TYPES,
  KHATA_DIRECTIONS,
  KHATA_PAYMENT_METHODS,
  KHATA_REFERENCE_TYPES,
} from "../utils/constants.js";

const khataTransactionSchema =
  new mongoose.Schema(
    {
      storeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Store",
        required: true,
        immutable: true,
      },

      customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Customer",
        required: true,
        immutable: true,
      },

      transactionType: {
        type: String,
        enum: Object.values(
          KHATA_TRANSACTION_TYPES
        ),
        required: true,
      },

      direction: {
        type: String,
        enum: Object.values(KHATA_DIRECTIONS),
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
          ...Object.values(
            KHATA_PAYMENT_METHODS
          ),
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

      referenceType: {
        type: String,
        enum: Object.values(
          KHATA_REFERENCE_TYPES
        ),
        required: true,
      },

      referenceId: {
        type: mongoose.Schema.Types.ObjectId,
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

// Validate khata calculations
khataTransactionSchema.pre(
  "validate",
  function () {
    const debitTypes = [
      KHATA_TRANSACTION_TYPES.OPENING_BALANCE,
      KHATA_TRANSACTION_TYPES.CREDIT_SALE,
      KHATA_TRANSACTION_TYPES.ADJUSTMENT_IN,
    ];

    const creditTypes = [
      KHATA_TRANSACTION_TYPES.REPAYMENT,
      KHATA_TRANSACTION_TYPES.ADJUSTMENT_OUT,
      KHATA_TRANSACTION_TYPES.BILL_CANCELLATION,
      KHATA_TRANSACTION_TYPES.SALE_RETURN,
    ];

    if (
      debitTypes.includes(this.transactionType) &&
      this.direction !== KHATA_DIRECTIONS.DEBIT
    ) {
      this.invalidate(
        "direction",
        "This transaction must increase balance"
      );
    }

    if (
      creditTypes.includes(this.transactionType) &&
      this.direction !== KHATA_DIRECTIONS.CREDIT
    ) {
      this.invalidate(
        "direction",
        "This transaction must decrease balance"
      );
    }

    const expectedBalance =
      this.direction === KHATA_DIRECTIONS.DEBIT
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
        "Invalid resulting khata balance"
      );
    }

    if (
      this.newBalancePaise !== expectedBalance
    ) {
      this.invalidate(
        "newBalancePaise",
        "Khata balance does not match transaction"
      );
    }

    // Validate repayment details
    if (
      this.transactionType ===
      KHATA_TRANSACTION_TYPES.REPAYMENT
    ) {
      if (
        this.cashPaise + this.upiPaise !==
        this.amountPaise
      ) {
        this.invalidate(
          "amountPaise",
          "Payment breakdown must match repayment"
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
    } else {
      if (
        this.paymentMethod !== null ||
        this.cashPaise !== 0 ||
        this.upiPaise !== 0
      ) {
        this.invalidate(
          "paymentMethod",
          "Payment details are only allowed for repayments"
        );
      }
    }

    // Require sale reference for credit bills
    const saleTypes = [
      KHATA_TRANSACTION_TYPES.CREDIT_SALE,
      KHATA_TRANSACTION_TYPES.BILL_CANCELLATION,
    ];

    if (saleTypes.includes(this.transactionType)) {
      if (
        this.referenceType !==
          KHATA_REFERENCE_TYPES.SALE ||
        !this.referenceId
      ) {
        this.invalidate(
          "referenceId",
          "A valid sale reference is required"
        );
      }
    }
  }
);

// Prevent duplicate offline transactions
khataTransactionSchema.index(
  {
    storeId: 1,
    operationId: 1,
  },
  {
    unique: true,
  }
);

// Customer transaction history
khataTransactionSchema.index({
  storeId: 1,
  customerId: 1,
  createdAt: -1,
});

// Store-wide khata history
khataTransactionSchema.index({
  storeId: 1,
  createdAt: -1,
});

// Reference-based transaction lookup
khataTransactionSchema.index({
  storeId: 1,
  referenceType: 1,
  referenceId: 1,
});

const KhataTransaction = mongoose.model(
  "KhataTransaction",
  khataTransactionSchema
);

export default KhataTransaction;
