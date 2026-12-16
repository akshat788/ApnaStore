
import ApiError from "../utils/ApiError.js";

export const validateChangePassword = (req, res, next) => {
  const data = req.body;

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return next(
      new ApiError(400, "Invalid password change data")
    );
  }

  const fields = Object.keys(data);

  if (
    fields.length !== 2 ||
    !Object.hasOwn(data, "currentPassword") ||
    !Object.hasOwn(data, "newPassword")
  ) {
    return next(
      new ApiError(
        400,
        "Current password and new password are required"
      )
    );
  }

  const { currentPassword, newPassword } = data;

  if (
    typeof currentPassword !== "string" ||
    currentPassword.length === 0 ||
    Buffer.byteLength(currentPassword, "utf8") > 72
  ) {
    return next(
      new ApiError(400, "Invalid current password")
    );
  }

  if (
    typeof newPassword !== "string" ||
    newPassword.length < 12 ||
    newPassword.trim().length === 0 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    return next(
      new ApiError(
        400,
        "New password must contain at least 12 characters and must not exceed 72 bytes"
      )
    );
  }

  if (currentPassword === newPassword) {
    return next(
      new ApiError(
        400,
        "New password must differ from current password"
      )
    );
  }

  req.body = {
    currentPassword,
    newPassword,
  };

  next();
};
