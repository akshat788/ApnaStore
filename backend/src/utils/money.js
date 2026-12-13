
export const assertNonNegativeInteger = (
  value,
  name = "Value"
) => {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(
      `${name} must be a non-negative safe integer`
    );
  }
};

const toSafeNumber = (value) => {
  if (
    value > BigInt(Number.MAX_SAFE_INTEGER) ||
    value < BigInt(Number.MIN_SAFE_INTEGER)
  ) {
    throw new RangeError(
      "Calculation exceeds safe integer range"
    );
  }

  return Number(value);
};

// Convert rupees into integer paise
export const rupeesToPaise = (rupees) => {
  const value = String(rupees).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    throw new TypeError("Invalid rupee amount");
  }

  const [whole, fraction = ""] = value.split(".");

  const paise =
    BigInt(whole) * 100n +
    BigInt(fraction.padEnd(2, "0"));

  return toSafeNumber(paise);
};

// Convert paise into rupees for display
export const paiseToRupees = (paise) => {
  if (!Number.isSafeInteger(paise)) {
    throw new TypeError("Invalid paise amount");
  }

  return paise / 100;
};

// Format Indian currency
export const formatCurrency = (paise) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(paiseToRupees(paise));
};

// Multiply and divide with half-up rounding
export const multiplyDivideRound = (
  first,
  second,
  divisor
) => {
  assertNonNegativeInteger(first, "First value");
  assertNonNegativeInteger(second, "Second value");
  assertNonNegativeInteger(divisor, "Divisor");

  if (divisor === 0) {
    throw new RangeError("Divisor cannot be zero");
  }

  const numerator = BigInt(first) * BigInt(second);
  const denominator = BigInt(divisor);

  return toSafeNumber(
    (numerator + denominator / 2n) /
      denominator
  );
};

// Calculate product line total
export const calculateLineTotal = (
  quantity,
  pricePaise,
  unitMultiplier
) => {
  return multiplyDivideRound(
    quantity,
    pricePaise,
    unitMultiplier
  );
};

// Calculate quantity for amount-based sales
export const calculateQuantityFromAmount = (
  amountPaise,
  pricePaise,
  unitMultiplier
) => {
  return multiplyDivideRound(
    amountPaise,
    unitMultiplier,
    pricePaise
  );
};

// Safely add financial values
export const sumPaise = (values) => {
  const total = values.reduce((sum, value) => {
    assertNonNegativeInteger(value, "Amount");
    return sum + BigInt(value);
  }, 0n);

  return toSafeNumber(total);
};

// Calculate weighted-average purchase cost
export const calculateWeightedAverageCost = (
  existingStock,
  existingCost,
  incomingStock,
  incomingCost
) => {
  assertNonNegativeInteger(existingStock);
  assertNonNegativeInteger(existingCost);
  assertNonNegativeInteger(incomingStock);
  assertNonNegativeInteger(incomingCost);

  const totalStock =
    BigInt(existingStock) + BigInt(incomingStock);

  if (totalStock === 0n) return 0;

  const totalCost =
    BigInt(existingStock) * BigInt(existingCost) +
    BigInt(incomingStock) * BigInt(incomingCost);

  return toSafeNumber(
    (totalCost + totalStock / 2n) / totalStock
  );
};
