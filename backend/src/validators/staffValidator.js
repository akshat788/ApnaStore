
import mongoose from "mongoose";
import ApiError from "../utils/ApiError.js";

import {
  USER_ROLES,
  LANGUAGES,
} from "../utils/constants.js";

import {
  PERMISSION_KEYS,
} from "../utils/permissions.js";

const EDITABLE_FIELDS = [
  "name",
  "username",
  "email",
  "phone",
  "role",
  "preferredLanguage",
  "permissions",
];

const isObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

const hasField = (object, key) =>
  Object.hasOwn(object, key);

const validateAccountFields = (
  data,
  isCreate = false
) => {
  const errors = [];

  const addError = (field, message) => {
    errors.push({ field, message });
  };

  const shouldValidate = (field) =>
    isCreate || hasField(data, field);

  if (shouldValidate("name")) {
    if (
      typeof data.name !== "string" ||
      data.name.trim().length === 0 ||
      data.name.trim().length > 100
    ) {
      addError("name", "Enter a valid name");
    }
  }

  if (shouldValidate("username")) {
    if (
      typeof data.username !== "string" ||
      !/^[a-z0-9._-]{3,30}$/.test(
        data.username.trim().toLowerCase()
      )
    ) {
      addError(
        "username",
        "Username must contain 3 to 30 valid characters"
      );
    }
  }

  if (isCreate) {
    if (
      typeof data.password !== "string" ||
      data.password.length < 12 ||
      Buffer.byteLength(data.password, "utf8") > 72
    ) {
      addError(
        "password",
        "Password must contain at least 12 characters and no more than 72 bytes"
      );
    }
  }

  if (shouldValidate("role")) {
    if (
      ![
        USER_ROLES.MANAGER,
        USER_ROLES.STAFF,
      ].includes(data.role)
    ) {
      addError("role", "Role must be manager or staff");
    }
  }

  if (shouldValidate("email")) {
    if (
      typeof data.email !== "string" ||
      data.email.length > 254 ||
      (
        data.email.trim() !== "" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
          data.email.trim()
        )
      )
    ) {
      addError("email", "Enter a valid email");
    }
  }

  if (shouldValidate("phone")) {
    if (
      typeof data.phone !== "string" ||
      (
        data.phone.trim() !== "" &&
        !/^[6-9]\d{9}$/.test(data.phone.trim())
      )
    ) {
      addError(
        "phone",
        "Enter a valid Indian mobile number"
      );
    }
  }

  if (shouldValidate("preferredLanguage")) {
    if (
      !Object.values(LANGUAGES).includes(
        data.preferredLanguage
      )
    ) {
      addError(
        "preferredLanguage",
        "Language must be en or hi"
      );
    }
  }

  if (shouldValidate("permissions")) {
    if (!isObject(data.permissions)) {
      addError(
        "permissions",
        "Permissions must be an object"
      );
    } else {
      for (const [key, value] of Object.entries(
        data.permissions
      )) {
        if (!PERMISSION_KEYS.includes(key)) {
          addError(
            `permissions.${key}`,
            "Unknown permission"
          );
        } else if (typeof value !== "boolean") {
          addError(
            `permissions.${key}`,
            "Permission must be true or false"
          );
        }
      }

      if (
        data.role === USER_ROLES.STAFF &&
        data.permissions.canViewProfit === true
      ) {
        addError(
          "permissions.canViewProfit",
          "Staff cannot view profit information"
        );
      }
    }
  }

  return errors;
};

const normalizeAccountFields = (data) => {
  const normalized = { ...data };

  if (hasField(data, "name")) {
    normalized.name = data.name.trim();
  }

  if (hasField(data, "username")) {
    normalized.username =
      data.username.trim().toLowerCase();
  }

  if (hasField(data, "email")) {
    normalized.email =
      data.email.trim().toLowerCase();
  }

  if (hasField(data, "phone")) {
    normalized.phone = data.phone.trim();
  }

  return normalized;
};

// ========================================
// 1. VALIDATE STAFF CREATION
// ========================================

export const validateCreateStaff = (req, res, next) => {
  if (!isObject(req.body)) {
    return next(
      new ApiError(400, "Invalid request body")
    );
  }

  const {
    name,
    username,
    password,
    role,
    email = "",
    phone = "",
    preferredLanguage = LANGUAGES.ENGLISH,
    permissions = {},
  } = req.body;

  const data = {
    name,
    username,
    password,
    role,
    email,
    phone,
    preferredLanguage,
    permissions,
  };

  const errors = validateAccountFields(data, true);

  if (errors.length > 0) {
    return next(
      new ApiError(
        400,
        "Invalid staff account details",
        errors
      )
    );
  }

  req.body = normalizeAccountFields(data);

  next();
};

// ========================================
// 2. VALIDATE STAFF SEARCH AND FILTERS
// ========================================

export const validateStaffQuery = (req, res, next) => {
  const {
    search = "",
    role = "all",
    status = "all",
    page = "1",
    limit = "10",
  } = req.query;

  const errors = [];

  if (
    typeof search !== "string" ||
    search.trim().length > 100
  ) {
    errors.push({
      field: "search",
      message: "Invalid search query",
    });
  }

  if (!["all", "manager", "staff"].includes(role)) {
    errors.push({
      field: "role",
      message: "Invalid role filter",
    });
  }

  if (!["all", "active", "inactive"].includes(status)) {
    errors.push({
      field: "status",
      message: "Invalid status filter",
    });
  }

  const pageNumber =
    typeof page === "string" ? Number(page) : NaN;

  const limitNumber =
    typeof limit === "string" ? Number(limit) : NaN;

  if (
    typeof page !== "string" ||
    !/^\d+$/.test(page) ||
    !Number.isSafeInteger(pageNumber) ||
    pageNumber < 1 ||
    pageNumber > 10000
  ) {
    errors.push({
      field: "page",
      message: "Page must be between 1 and 10000",
    });
  }

  if (
    typeof limit !== "string" ||
    !/^\d+$/.test(limit) ||
    !Number.isSafeInteger(limitNumber) ||
    limitNumber < 1 ||
    limitNumber > 100
  ) {
    errors.push({
      field: "limit",
      message: "Limit must be between 1 and 100",
    });
  }

  if (errors.length > 0) {
    return next(
      new ApiError(
        400,
        "Invalid staff query parameters",
        errors
      )
    );
  }

  req.staffQuery = {
    search: search.trim(),
    role,
    status,
    page: pageNumber,
    limit: limitNumber,
  };

  next();
};

// ========================================
// 3. VALIDATE STAFF ID
// ========================================

export const validateStaffId = (req, res, next) => {
  if (
    !mongoose.isObjectIdOrHexString(req.params.id)
  ) {
    return next(
      new ApiError(400, "Invalid staff account ID")
    );
  }

  next();
};

// ========================================
// 4. VALIDATE STAFF UPDATE
// ========================================

export const validateUpdateStaff = (req, res, next) => {
  if (!isObject(req.body)) {
    return next(
      new ApiError(400, "Invalid request body")
    );
  }

  const fields = Object.keys(req.body);

  if (fields.length === 0) {
    return next(
      new ApiError(
        400,
        "Provide at least one field to update"
      )
    );
  }

  const errors = [];

  for (const field of fields) {
    if (!EDITABLE_FIELDS.includes(field)) {
      errors.push({
        field,
        message: "This field cannot be updated",
      });
    }
  }

  if (errors.length > 0) {
    return next(
      new ApiError(
        400,
        "Invalid staff update fields",
        errors
      )
    );
  }

  const validationErrors = validateAccountFields(
    req.body
  );

  if (validationErrors.length > 0) {
    return next(
      new ApiError(
        400,
        "Invalid staff account details",
        validationErrors
      )
    );
  }

  req.body = normalizeAccountFields(req.body);

  next();
};
