
export const USER_ROLES = Object.freeze({
  OWNER: "owner",
  MANAGER: "manager",
  STAFF: "staff",
});

export const USER_STATUS = Object.freeze({
  ACTIVE: "active",
  INACTIVE: "inactive",
});

export const LANGUAGES = Object.freeze({
  ENGLISH: "en",
  HINDI: "hi",
});


export const PRODUCT_TYPES = Object.freeze({
  LOOSE: "loose",
  PACKAGED: "packaged",
});

export const PRODUCT_UNITS = Object.freeze({
  KILOGRAM: "kg",
  GRAM: "g",
  LITRE: "l",
  MILLILITRE: "ml",
  PIECE: "pcs",
  PACKET: "packet",
});

export const BASE_UNITS = Object.freeze({
  GRAM: "g",
  MILLILITRE: "ml",
  PIECE: "pcs",
});

export const SELLING_MODES = Object.freeze({
  WEIGHT: "weight",
  VOLUME: "volume",
  QUANTITY: "quantity",
  AMOUNT: "amount",
});


export const STOCK_TRANSACTION_TYPES = Object.freeze({
  OPENING_STOCK: "opening_stock",
  PURCHASE: "purchase",
  SALE: "sale",
  SALE_RETURN: "sale_return",
  PURCHASE_RETURN: "purchase_return",
  ADJUSTMENT_IN: "adjustment_in",
  ADJUSTMENT_OUT: "adjustment_out",
  DAMAGE: "damage",
  EXPIRY: "expiry",
  BILL_CANCELLATION: "bill_cancellation",
});

export const STOCK_DIRECTIONS = Object.freeze({
  IN: "in",
  OUT: "out",
});

export const STOCK_REFERENCE_TYPES = Object.freeze({
  PRODUCT: "product",
  SALE: "sale",
  PURCHASE: "purchase",
  ADJUSTMENT: "adjustment",
  RETURN: "return",
});


export const PAYMENT_METHODS = Object.freeze({
  CASH: "cash",
  UPI: "upi",
  CREDIT: "credit",
  MIXED: "mixed",
});

export const PAYMENT_STATUS = Object.freeze({
  PAID: "paid",
  PARTIAL: "partial",
  UNPAID: "unpaid",
});

export const SALE_STATUS = Object.freeze({
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});

export const SALE_SOURCES = Object.freeze({
  ONLINE: "online",
  OFFLINE: "offline",
});

export const COUNTER_TYPES = Object.freeze({
  SALE: "sale",
  PURCHASE: "purchase",
});


export const KHATA_TRANSACTION_TYPES = Object.freeze({
  OPENING_BALANCE: "opening_balance",
  CREDIT_SALE: "credit_sale",
  REPAYMENT: "repayment",
  ADJUSTMENT_IN: "adjustment_in",
  ADJUSTMENT_OUT: "adjustment_out",
  BILL_CANCELLATION: "bill_cancellation",
  SALE_RETURN: "sale_return",
});

export const KHATA_DIRECTIONS = Object.freeze({
  DEBIT: "debit",
  CREDIT: "credit",
});

export const KHATA_PAYMENT_METHODS = Object.freeze({
  CASH: "cash",
  UPI: "upi",
  MIXED: "mixed",
});

export const KHATA_REFERENCE_TYPES = Object.freeze({
  CUSTOMER: "customer",
  SALE: "sale",
  REPAYMENT: "repayment",
  ADJUSTMENT: "adjustment",
  RETURN: "return",
});


export const PURCHASE_STATUS = Object.freeze({
  COMPLETED: "completed",
  CANCELLED: "cancelled",
});

export const SUPPLIER_TRANSACTION_TYPES = Object.freeze({
  OPENING_BALANCE: "opening_balance",
  CREDIT_PURCHASE: "credit_purchase",
  REPAYMENT: "repayment",
  PURCHASE_RETURN: "purchase_return",
  PURCHASE_CANCELLATION: "purchase_cancellation",
  ADJUSTMENT_IN: "adjustment_in",
  ADJUSTMENT_OUT: "adjustment_out",
});

export const SUPPLIER_BALANCE_DIRECTIONS = Object.freeze({
  INCREASE: "increase",
  DECREASE: "decrease",
});


export const EXPENSE_PAYMENT_METHODS = Object.freeze({
  CASH: "cash",
  UPI: "upi",
  BANK_TRANSFER: "bank_transfer",
  OTHER: "other",
});

export const EXPENSE_STATUS = Object.freeze({
  RECORDED: "recorded",
  CANCELLED: "cancelled",
});

export const RECEIPT_FORMATS = Object.freeze({
  A4: "a4",
  THERMAL_58: "thermal_58",
  THERMAL_80: "thermal_80",
});

export const COSTING_METHODS = Object.freeze({
  WEIGHTED_AVERAGE: "weighted_average",
});

export const CURRENCY = "INR";

export const TIMEZONE = "Asia/Kolkata";
