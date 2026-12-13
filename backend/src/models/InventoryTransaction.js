
import mongoose from "mongoose";

import {
  BASE_UNITS,
  STOCK_TRANSACTION_TYPES,
  STOCK_DIRECTIONS,
  STOCK_REFERENCE_TYPES,
} from "../utils/constants.js";

const inventoryTransactionSchema =
  new mongoose.Schema(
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

      inventoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Inventory",
        required: true,
        immutable: true,
      },

      transactionType: {
        type: String,
        enum: Object.values(
          STOCK_TRANSACTION_TYPES
        ),
        required: true,
      },

      direction: {
        type: String,
        enum: Object.values(STOCK_DIRECTIONS),
        required: true,
      },

      quantity: {
        type: Number,
        required: true,
        min: 1,
        validate: Number.isSafeInteger,
      },

      baseUnit: {
        type: String,
        enum: Object.values(BASE_UNITS),
        required: true,
      },

      previousStock: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger,
      },

      newStock: {
        type: Number,
        required: true,
        min: 0,
        validate: Number.isSafeInteger,
      },

      unitCostPaise: {
        type: Number,
        default: null,
        min: 0,
        validate: {
          validator: (value) =>
            value === null ||
            Number.isSafeInteger(value),
        },
      },

      referenceType: {
        type: String,
        enum: Object.values(
          STOCK_REFERENCE_TYPES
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
        default: Date.now,
        required: true,
      },
    },
    {
      timestamps: {
        createdAt: true,
        updatedAt: false,
      },
    }
  );

// Validate stock calculations
inventoryTransactionSchema.pre(
  "validate",
  function () {
    const stockInTypes = [
      STOCK_TRANSACTION_TYPES.OPENING_STOCK,
      STOCK_TRANSACTION_TYPES.PURCHASE,
      STOCK_TRANSACTION_TYPES.SALE_RETURN,
      STOCK_TRANSACTION_TYPES.ADJUSTMENT_IN,
      STOCK_TRANSACTION_TYPES.BILL_CANCELLATION,
    ];

    const stockOutTypes = [
      STOCK_TRANSACTION_TYPES.SALE,
      STOCK_TRANSACTION_TYPES.PURCHASE_RETURN,
      STOCK_TRANSACTION_TYPES.ADJUSTMENT_OUT,
      STOCK_TRANSACTION_TYPES.DAMAGE,
      STOCK_TRANSACTION_TYPES.EXPIRY,
    ];

    if (
      stockInTypes.includes(this.transactionType) &&
      this.direction !== STOCK_DIRECTIONS.IN
    ) {
      this.invalidate(
        "direction",
        "This transaction must increase stock"
      );
    }

    if (
      stockOutTypes.includes(this.transactionType) &&
      this.direction !== STOCK_DIRECTIONS.OUT
    ) {
      this.invalidate(
        "direction",
        "This transaction must decrease stock"
      );
    }

    const expectedStock =
      this.direction === STOCK_DIRECTIONS.IN
        ? this.previousStock + this.quantity
        : this.previousStock - this.quantity;

    if (
      expectedStock < 0 ||
      !Number.isSafeInteger(expectedStock)
    ) {
      this.invalidate(
        "quantity",
        "Invalid resulting stock balance"
      );
    }

    if (this.newStock !== expectedStock) {
      this.invalidate(
        "newStock",
        "Stock balance does not match transaction"
      );
    }
  }
);

// Prevent duplicate stock operations
inventoryTransactionSchema.index(
  {
    storeId: 1,
    operationId: 1,
  },
  {
    unique: true,
  }
);

// Product-wise stock history
inventoryTransactionSchema.index({
  storeId: 1,
  productId: 1,
  createdAt: -1,
});

// Store-wide stock history
inventoryTransactionSchema.index({
  storeId: 1,
  createdAt: -1,
});

// Find transactions associated with a bill or purchase
inventoryTransactionSchema.index({
  storeId: 1,
  referenceType: 1,
  referenceId: 1,
});

const InventoryTransaction = mongoose.model(
  "InventoryTransaction",
  inventoryTransactionSchema
);

export default InventoryTransaction;
