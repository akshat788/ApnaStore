
import ApiError from "../utils/ApiError.js";

export const validateStaffPassword = (
  req,
  res,
  next
) => {
  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body)
  ) {
    return next(
      new ApiError(400, "Invalid request body")
    );
  }

  const fields = Object.keys(body);

  if (
    fields.length !== 1 ||
    !Object.hasOwn(body, "newPassword")
  ) {
    return next(
      new ApiError(
        400,
        "Only the newPassword field is allowed"
      )
    );
  }

  const { newPassword } = body;

  if (
    typeof newPassword !== "string" ||
    newPassword.length < 12 ||
    newPassword.trim().length === 0 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    return next(
      new ApiError(
        400,
        "Password must contain at least 12 characters and no more than 72 bytes"
      )
    );
  }

  req.body = {
    newPassword,
  };

  next();
};
