
import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";

import {
  models,
  Category,
  Inventory,
  InventoryTransaction,
  Customer,
  Settings,
} from "../src/models/index.js";

import {
  rupeesToPaise,
  paiseToRupees,
  calculateLineTotal,
  calculateQuantityFromAmount,
  calculateWeightedAverageCost,
  sumPaise,
} from "../src/utils/money.js";

import {
  toBaseQuantity,
  fromBaseQuantity,
  getStockStatus,
} from "../src/utils/quantity.js";

const objectId = () =>
  new mongoose.Types.ObjectId();

test("All 16 models are registered", () => {
  assert.equal(models.length, 16);

  assert.equal(
    new Set(models.map((m) => m.modelName)).size,
    16
  );
});

test("Rupees to paise conversion", () => {
  assert.equal(rupeesToPaise("45.50"), 4550);
  assert.equal(rupeesToPaise("0.01"), 1);
  assert.equal(paiseToRupees(4550), 45.5);
});

test("Invalid monetary amounts are rejected", () => {
  assert.throws(() => rupeesToPaise("-10"));
  assert.throws(() => rupeesToPaise("12.345"));
  assert.throws(() => rupeesToPaise("abc"));
});

test("Weight-based billing", () => {
  assert.equal(
    calculateLineTotal(500, 8000, 1000),
    4000
  );
});

test("Volume-based billing", () => {
  assert.equal(
    calculateLineTotal(250, 15000, 1000),
    3750
  );
});

test("Quantity-based billing", () => {
  assert.equal(
    calculateLineTotal(3, 3500, 1),
    10500
  );
});

test("Amount-based billing", () => {
  assert.equal(
    calculateQuantityFromAmount(5000, 8000, 1000),
    625
  );
});

test("Weighted-average inventory cost", () => {
  assert.equal(
    calculateWeightedAverageCost(
      20000,
      4000,
      30000,
      5000
    ),
    4600
  );
});

test("Safe money addition", () => {
  assert.equal(sumPaise([100, 200, 300]), 600);

  assert.throws(() =>
    sumPaise([Number.MAX_SAFE_INTEGER, 1])
  );
});

test("Base quantity conversion", () => {
  assert.equal(toBaseQuantity("2.5", "kg"), 2500);
  assert.equal(toBaseQuantity("0.75", "l"), 750);
  assert.equal(toBaseQuantity("3", "pcs"), 3);
  assert.equal(fromBaseQuantity(2500, "kg"), 2.5);
});

test("Fractional pieces are rejected", () => {
  assert.throws(() => toBaseQuantity("1.5", "pcs"));
});

test("Stock status calculation", () => {
  assert.equal(getStockStatus(0, 100), "out_of_stock");
  assert.equal(getStockStatus(50, 100), "low_stock");
  assert.equal(getStockStatus(500, 100), "in_stock");
});

test("Category names are normalized", async () => {
  const category = new Category({
    storeId: objectId(),
    name: "  Personal   Care  ",
    createdBy: objectId(),
  });

  await category.validate();

  assert.equal(
    category.normalizedName,
    "personal care"
  );
});

test("Negative inventory is rejected", async () => {
  const inventory = new Inventory({
    storeId: objectId(),
    productId: objectId(),
    baseUnit: "g",
    currentStock: -100,
  });

  await assert.rejects(
    inventory.validate(),
    /currentStock/
  );
});

test("Incorrect stock transaction is rejected", async () => {
  const transaction = new InventoryTransaction({
    storeId: objectId(),
    productId: objectId(),
    inventoryId: objectId(),
    transactionType: "sale",
    direction: "out",
    quantity: 200,
    baseUnit: "g",
    previousStock: 1000,
    newStock: 900,
    referenceType: "sale",
    operationId: "test-stock-operation",
    performedBy: objectId(),
  });

  await assert.rejects(
    transaction.validate(),
    /newStock/
  );
});

test("Negative customer balance is rejected", async () => {
  const customer = new Customer({
    storeId: objectId(),
    name: "Test Customer",
    outstandingBalancePaise: -100,
    createdBy: objectId(),
  });

  await assert.rejects(
    customer.validate(),
    /outstandingBalancePaise/
  );
});

test("Default settings are correct", async () => {
  const settings = new Settings({
    storeId: objectId(),
  });

  await settings.validate();

  assert.equal(
    settings.billing.allowCreditSales,
    true
  );

  assert.equal(
    settings.offline.enableOfflineBilling,
    true
  );

  assert.equal(
    settings.offline.syncIntervalSeconds,
    60
  );

  assert.equal(settings.receipt.format, "a4");
});
