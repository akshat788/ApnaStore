
import test from "node:test";
import assert from "node:assert/strict";

import {
  validateStaffPassword,
} from "../src/validators/staffPasswordValidator.js";

const runValidation = (body) => {
  const req = { body };

  let receivedError;
  let nextCalled = false;

  validateStaffPassword(req, {}, (error) => {
    nextCalled = true;
    receivedError = error;
  });

  assert.equal(nextCalled, true);

  return {
    req,
    error: receivedError,
  };
};

test("Valid new password is accepted", () => {
  const { req, error } = runValidation({
    newPassword: "ExamplePassword123",
  });

  assert.equal(error, undefined);

  assert.equal(
    req.body.newPassword,
    "ExamplePassword123"
  );
});

test("Minimum 12-character password is accepted", () => {
  const { error } = runValidation({
    newPassword: "Example12345",
  });

  assert.equal(error, undefined);
});

test("Short password is rejected", () => {
  const { error } = runValidation({
    newPassword: "Short123",
  });

  assert.equal(error.statusCode, 400);
});

test("Password exceeding 72 bytes is rejected", () => {
  const { error } = runValidation({
    newPassword: "a".repeat(73),
  });

  assert.equal(error.statusCode, 400);
});

test("Password containing only spaces is rejected", () => {
  const { error } = runValidation({
    newPassword: " ".repeat(12),
  });

  assert.equal(error.statusCode, 400);
});

test("Numeric password is rejected", () => {
  const { error } = runValidation({
    newPassword: 123456789012,
  });

  assert.equal(error.statusCode, 400);
});

test("Null password is rejected", () => {
  const { error } = runValidation({
    newPassword: null,
  });

  assert.equal(error.statusCode, 400);
});

test("Empty request body is rejected", () => {
  const { error } = runValidation({});

  assert.equal(error.statusCode, 400);
});

test("Additional role field is rejected", () => {
  const { error } = runValidation({
    newPassword: "ExamplePassword123",
    role: "owner",
  });

  assert.equal(error.statusCode, 400);
});

test("Additional tokenVersion field is rejected", () => {
  const { error } = runValidation({
    newPassword: "ExamplePassword123",
    tokenVersion: 0,
  });

  assert.equal(error.statusCode, 400);
});

test("Multibyte password exceeding bcrypt limit is rejected", () => {
  const { error } = runValidation({
    newPassword: "अ".repeat(25),
  });

  assert.equal(error.statusCode, 400);
});

test("Intentional password spaces are preserved", () => {
  const password = "  ExamplePassword123  ";

  const { req, error } = runValidation({
    newPassword: password,
  });

  assert.equal(error, undefined);
  assert.equal(req.body.newPassword, password);
});
