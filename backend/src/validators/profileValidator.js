
import ApiError from "../utils/ApiError.js";
import { LANGUAGES } from "../utils/constants.js";

const EDITABLE_FIELDS = Object.freeze([
  "name",
  "email",
  "phone",
  "preferredLanguage",
]);

export const validateUpdateProfile = (req, res, next) => {
  const data = req.body;

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return next(
      new ApiError(400, "Invalid profile update data")
    );
  }

  const fields = Object.keys(data);

  if (fields.length === 0) {
    return next(
      new ApiError(400, "At least one profile field is required")
    );
  }

  if (
    fields.some(
      (field) => !EDITABLE_FIELDS.includes(field)
    )
  ) {
    return next(
      new ApiError(
        400,
        "One or more profile fields cannot be updated"
      )
    );
  }

  const updates = {};

  // Name
  if (Object.hasOwn(data, "name")) {
    if (
      typeof data.name !== "string" ||
      data.name.trim().length === 0 ||
      data.name.trim().length > 100
    ) {
      return next(
        new ApiError(
          400,
          "Name must contain 1 to 100 characters"
        )
      );
    }

    updates.name = data.name.trim();
  }

  // Email
  if (Object.hasOwn(data, "email")) {
    if (typeof data.email !== "string") {
      return next(
        new ApiError(400, "Invalid email address")
      );
    }

    const email = data.email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      email.length > 254 ||
      (email !== "" && !emailRegex.test(email))
    ) {
      return next(
        new ApiError(400, "Invalid email address")
      );
    }

    updates.email = email;
  }

  // Phone
  if (Object.hasOwn(data, "phone")) {
    if (typeof data.phone !== "string") {
      return next(
        new ApiError(400, "Invalid phone number")
      );
    }

    const phone = data.phone
      .trim()
      .replace(/[\s-]/g, "")
      .replace(/^\+91/, "");

    if (
      phone !== "" &&
      !/^[6-9]\d{9}$/.test(phone)
    ) {
      return next(
        new ApiError(
          400,
          "Enter a valid Indian mobile number"
        )
      );
    }

    updates.phone = phone;
  }

  // Preferred language
  if (Object.hasOwn(data, "preferredLanguage")) {
    if (
      !Object.values(LANGUAGES).includes(
        data.preferredLanguage
      )
    ) {
      return next(
        new ApiError(
          400,
          "Preferred language must be en or hi"
        )
      );
    }

    updates.preferredLanguage =
      data.preferredLanguage;
  }

  req.body = updates;

  next();
};
