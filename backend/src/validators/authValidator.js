
import ApiError from "../utils/ApiError.js";

export const validateLogin = (req, res, next) => {
  const { username, password } = req.body || {};

  const errors = [];

  if (
    typeof username !== "string" ||
    !/^[a-z0-9._-]{3,30}$/.test(
      username.trim().toLowerCase()
    )
  ) {
    errors.push({
      field: "username",
      message: "Enter a valid username",
    });
  }

  if (
    typeof password !== "string" ||
    password.length === 0 ||
    Buffer.byteLength(password, "utf8") > 72
  ) {
    errors.push({
      field: "password",
      message: "Enter a valid password",
    });
  }

  if (errors.length > 0) {
    return next(
      new ApiError(
        400,
        "Invalid login credentials",
        errors
      )
    );
  }

  req.body = {
    username: username.trim().toLowerCase(),
    password,
  };

  next();
};
