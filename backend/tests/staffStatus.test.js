
import test from "node:test";
import assert from "node:assert/strict";

import {
  validateStaffStatus,
} from "../src/validators/staffStatusValidator.js";

const runValidation = (body) => {
  const req = { body };

  let receivedError;
  let nextCalled = false;

  validateStaffStatus(req, {}, (error) => {
    nextCalled = true;
    receivedError = error;
  });

  assert.equal(nextCalled, true);

  return {
    req,
    error: receivedError,
  };
};

test("Active status is accepted", () => {
  const { req, error } = runValidation({
    status: "active",
  });

  assert.equal(error, undefined);
  assert.equal(req.body.status, "active");
});

test("Inactive status is accepted", () => {
  const { req, error } = runValidation({
    status: "inactive",
  });

  assert.equal(error, undefined);
  assert.equal(req.body.status, "inactive");
});

test("Unknown status is rejected", () => {
  const { error } = runValidation({
    status: "suspended",
  });

  assert.equal(error.statusCode, 400);
});

test("Empty body is rejected", () => {
  const { error } = runValidation({});

  assert.equal(error.statusCode, 400);
});

test("Boolean status is rejected", () => {
  const { error } = runValidation({
    status: true,
  });

  assert.equal(error.statusCode, 400);
});

test("Null status is rejected", () => {
  const { error } = runValidation({
    status: null,
  });

  assert.equal(error.statusCode, 400);
});

test("Additional role field is rejected", () => {
  const { error } = runValidation({
    status: "active",
    role: "owner",
  });

  assert.equal(error.statusCode, 400);
});

test("Additional token version is rejected", () => {
  const { error } = runValidation({
    status: "active",
    tokenVersion: 0,
  });

  assert.equal(error.statusCode, 400);
});

test("Array body is rejected", () => {
  const { error } = runValidation([
    { status: "active" },
  ]);

  assert.equal(error.statusCode, 400);
});

test("Missing request body is rejected", () => {
  const { error } = runValidation(undefined);

  assert.equal(error.statusCode, 400);
});
