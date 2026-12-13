
import {
  PRODUCT_UNITS,
  BASE_UNITS,
} from "./constants.js";

export const UNIT_CONFIG = Object.freeze({
  [PRODUCT_UNITS.KILOGRAM]: Object.freeze({
    baseUnit: BASE_UNITS.GRAM,
    multiplier: 1000,
  }),

  [PRODUCT_UNITS.GRAM]: Object.freeze({
    baseUnit: BASE_UNITS.GRAM,
    multiplier: 1,
  }),

  [PRODUCT_UNITS.LITRE]: Object.freeze({
    baseUnit: BASE_UNITS.MILLILITRE,
    multiplier: 1000,
  }),

  [PRODUCT_UNITS.MILLILITRE]: Object.freeze({
    baseUnit: BASE_UNITS.MILLILITRE,
    multiplier: 1,
  }),

  [PRODUCT_UNITS.PIECE]: Object.freeze({
    baseUnit: BASE_UNITS.PIECE,
    multiplier: 1,
  }),

  [PRODUCT_UNITS.PACKET]: Object.freeze({
    baseUnit: BASE_UNITS.PIECE,
    multiplier: 1,
  }),
});

export const getUnitConfig = (unit) => {
  if (!Object.hasOwn(UNIT_CONFIG, unit)) {
    throw new TypeError(`Unsupported unit: ${unit}`);
  }

  return UNIT_CONFIG[unit];
};

// Convert display quantity into base quantity
export const toBaseQuantity = (quantity, unit) => {
  const { multiplier } = getUnitConfig(unit);

  const value = String(quantity).trim();

  if (!/^\d+(\.\d{1,3})?$/.test(value)) {
    throw new TypeError("Invalid quantity");
  }

  const [whole, fraction = ""] = value.split(".");

  const scaled =
    BigInt(whole) * 1000n +
    BigInt(fraction.padEnd(3, "0"));

  const numerator = scaled * BigInt(multiplier);

  if (numerator % 1000n !== 0n) {
    throw new RangeError(
      "Quantity cannot be represented in base units"
    );
  }

  const result = numerator / 1000n;

  if (result > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new RangeError("Quantity is too large");
  }

  return Number(result);
};

// Convert base quantity into display quantity
export const fromBaseQuantity = (quantity, unit) => {
  const { multiplier } = getUnitConfig(unit);

  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 0
  ) {
    throw new TypeError("Invalid base quantity");
  }

  return quantity / multiplier;
};

// Format quantity with unit
export const formatQuantity = (quantity, unit) => {
  const value = fromBaseQuantity(quantity, unit);

  return `${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 3,
  }).format(value)} ${unit}`;
};

// Determine current stock status
export const getStockStatus = (
  currentStock,
  lowStockThreshold
) => {
  if (
    !Number.isSafeInteger(currentStock) ||
    currentStock < 0 ||
    !Number.isSafeInteger(lowStockThreshold) ||
    lowStockThreshold < 0
  ) {
    throw new TypeError("Invalid stock values");
  }

  if (currentStock === 0) {
    return "out_of_stock";
  }

  if (currentStock <= lowStockThreshold) {
    return "low_stock";
  }

  return "in_stock";
};
