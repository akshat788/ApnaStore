
import mongoose from "mongoose";

import {
  COUNTER_TYPES,
} from "../utils/constants.js";

const counterSchema = new mongoose.Schema(
  {
    storeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Store",
      required: true,
      immutable: true,
    },

    counterType: {
      type: String,
      enum: Object.values(COUNTER_TYPES),
      required: true,
      immutable: true,
    },

    sequence: {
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

counterSchema.index(
  {
    storeId: 1,
    counterType: 1,
  },
  {
    unique: true,
  }
);

const Counter = mongoose.model(
  "Counter",
  counterSchema
);

export default Counter;
