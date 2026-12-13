
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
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

    imageUrl: {
      type: String,
      default: "",
    },

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
      validate: Number.isSafeInteger,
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

categorySchema.pre("validate", function () {
  if (this.name) {
    this.normalizedName = this.name
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase();
  }
});

// Prevent duplicate categories within a store
categorySchema.index(
  {
    storeId: 1,
    normalizedName: 1,
  },
  {
    unique: true,
  }
);

categorySchema.index({
  storeId: 1,
  isActive: 1,
  sortOrder: 1,
});

const Category = mongoose.model(
  "Category",
  categorySchema
);

export default Category;
