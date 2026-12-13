
import mongoose from "mongoose";

const expenseCategorySchema = new mongoose.Schema(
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
      maxlength: 80,
    },

    nameHindi: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },

    normalizedName: {
      type: String,
      required: true,
      select: false,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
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
  },
  {
    timestamps: true,
  }
);

expenseCategorySchema.pre(
  "validate",
  function () {
    if (this.name) {
      this.normalizedName = this.name
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();
    }
  }
);

expenseCategorySchema.index(
  {
    storeId: 1,
    normalizedName: 1,
  },
  {
    unique: true,
  }
);

expenseCategorySchema.index({
  storeId: 1,
  isActive: 1,
  name: 1,
});

const ExpenseCategory = mongoose.model(
  "ExpenseCategory",
  expenseCategorySchema
);

export default ExpenseCategory;
