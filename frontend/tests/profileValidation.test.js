
import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeProfile,
  validateProfile,
  getProfileChanges,
  getByteLength,
  validatePasswordChange,
} from "../src/utils/profileValidation.js";

const validProfile = {
  name: "Test User",
  email: "test@example.com",
  phone: "9876543210",
  preferredLanguage: "en",
};

const validPassword = {
  currentPassword: "OldPassword123!",
  newPassword: "NewPassword456!",
  confirmPassword: "NewPassword456!",
};

test("Valid profile is accepted", () => {
  assert.deepEqual(
    validateProfile(validProfile),
    {}
  );
});

test("Profile name is trimmed", () => {
  assert.equal(
    normalizeProfile({
      name: "  Test User  ",
    }).name,
    "Test User"
  );
});

test("Empty name is rejected", () => {
  assert.equal(
    validateProfile({
      ...validProfile,
      name: " ",
    }).name,
    "invalidName"
  );
});

test("Name longer than 100 characters is rejected", () => {
  assert.equal(
    validateProfile({
      ...validProfile,
      name: "a".repeat(101),
    }).name,
    "invalidName"
  );
});

test("Email is normalized to lowercase", () => {
  assert.equal(
    normalizeProfile({
      email: " TEST@EXAMPLE.COM ",
    }).email,
    "test@example.com"
  );
});

test("Invalid email is rejected", () => {
  assert.equal(
    validateProfile({
      ...validProfile,
      email: "invalid-email",
    }).email,
    "invalidEmail"
  );
});

test("Email longer than 254 characters is rejected", () => {
  assert.equal(
    validateProfile({
      ...validProfile,
      email: `${"a".repeat(255)}@example.com`,
    }).email,
    "invalidEmail"
  );
});

test("Optional email can be empty", () => {
  assert.deepEqual(
    validateProfile({
      ...validProfile,
      email: "",
    }),
    {}
  );
});

test("Indian country code is removed", () => {
  assert.equal(
    normalizeProfile({
      phone: "+91 98765-43210",
    }).phone,
    "9876543210"
  );
});

test("Invalid phone number is rejected", () => {
  assert.equal(
    validateProfile({
      ...validProfile,
      phone: "1234567890",
    }).phone,
    "invalidPhone"
  );
});

test("Short phone number is rejected", () => {
  assert.equal(
    validateProfile({
      ...validProfile,
      phone: "98765",
    }).phone,
    "invalidPhone"
  );
});

test("Optional phone can be empty", () => {
  assert.deepEqual(
    validateProfile({
      ...validProfile,
      phone: "",
    }),
    {}
  );
});

test("Hindi language is accepted", () => {
  assert.deepEqual(
    validateProfile({
      ...validProfile,
      preferredLanguage: "hi",
    }),
    {}
  );
});

test("Unsupported language is rejected", () => {
  assert.equal(
    validateProfile({
      ...validProfile,
      preferredLanguage: "fr",
    }).preferredLanguage,
    "invalidLanguage"
  );
});

test("Only changed fields are submitted", () => {
  assert.deepEqual(
    getProfileChanges(validProfile, {
      ...validProfile,
      name: "Updated User",
    }),
    { name: "Updated User" }
  );
});

test("Unchanged profile produces empty update", () => {
  assert.deepEqual(
    getProfileChanges(
      validProfile,
      validProfile
    ),
    {}
  );
});

test("Equivalent normalized values are unchanged", () => {
  assert.deepEqual(
    getProfileChanges(validProfile, {
      ...validProfile,
      name: " Test User ",
      email: "TEST@EXAMPLE.COM",
      phone: "+91 9876543210",
    }),
    {}
  );
});

test("Protected fields are excluded from profile updates", () => {
  assert.deepEqual(
    getProfileChanges(validProfile, {
      ...validProfile,
      role: "owner",
      username: "admin",
      permissions: {
        canViewProfit: true,
      },
      password: "secret",
    }),
    {}
  );
});

test("Valid password change is accepted", () => {
  assert.deepEqual(
    validatePasswordChange(validPassword),
    {}
  );
});

test("Current password is required", () => {
  assert.equal(
    validatePasswordChange({
      ...validPassword,
      currentPassword: "",
    }).currentPassword,
    "invalidCurrentPassword"
  );
});

test("Current password cannot exceed 72 bytes", () => {
  assert.equal(
    validatePasswordChange({
      ...validPassword,
      currentPassword: "a".repeat(73),
    }).currentPassword,
    "invalidCurrentPassword"
  );
});

test("New password requires at least 12 characters", () => {
  assert.equal(
    validatePasswordChange({
      ...validPassword,
      newPassword: "short",
      confirmPassword: "short",
    }).newPassword,
    "invalidNewPassword"
  );
});

test("Exactly 12 characters are accepted", () => {
  assert.deepEqual(
    validatePasswordChange({
      ...validPassword,
      newPassword: "Abcdef123456",
      confirmPassword: "Abcdef123456",
    }),
    {}
  );
});

test("Whitespace-only password is rejected", () => {
  assert.equal(
    validatePasswordChange({
      ...validPassword,
      newPassword: " ".repeat(12),
      confirmPassword: " ".repeat(12),
    }).newPassword,
    "invalidNewPassword"
  );
});

test("New password cannot exceed 72 bytes", () => {
  const password = "a".repeat(73);

  assert.equal(
    validatePasswordChange({
      ...validPassword,
      newPassword: password,
      confirmPassword: password,
    }).newPassword,
    "invalidNewPassword"
  );
});

test("Exactly 72 ASCII bytes are accepted", () => {
  const password = "a".repeat(72);

  assert.deepEqual(
    validatePasswordChange({
      ...validPassword,
      newPassword: password,
      confirmPassword: password,
    }),
    {}
  );
});

test("UTF-8 password length is measured in bytes", () => {
  assert.equal(
    getByteLength("क".repeat(25)),
    75
  );
});

test("Multibyte password exceeding 72 bytes is rejected", () => {
  const password = "क".repeat(25);

  assert.equal(
    validatePasswordChange({
      ...validPassword,
      newPassword: password,
      confirmPassword: password,
    }).newPassword,
    "invalidNewPassword"
  );
});

test("New password must differ from current password", () => {
  assert.equal(
    validatePasswordChange({
      ...validPassword,
      newPassword: validPassword.currentPassword,
      confirmPassword: validPassword.currentPassword,
    }).newPassword,
    "samePassword"
  );
});

test("Password confirmation must match", () => {
  assert.equal(
    validatePasswordChange({
      ...validPassword,
      confirmPassword: "DifferentPassword123!",
    }).confirmPassword,
    "passwordMismatch"
  );
});

test("Password confirmation is required", () => {
  assert.equal(
    validatePasswordChange({
      ...validPassword,
      confirmPassword: "",
    }).confirmPassword,
    "passwordMismatch"
  );
});
