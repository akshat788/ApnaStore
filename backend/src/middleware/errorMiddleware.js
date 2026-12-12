
import ApiError from "../utils/ApiError.js";

// Handle routes that do not exist
export const notFound = (req, res, next) => {
  next(
    new ApiError(
      404,
      `Route not found: ${req.method} ${req.path}`
    )
  );
};

// Centralized error handler
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode =
    err.statusCode || err.status || 500;

  let message =
    err.message || "Internal server error";

  let errors = err.errors || [];

  // MongoDB invalid ID
  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID";
    errors = [];
  }

  // MongoDB duplicate entry
  if (err.code === 11000) {
    statusCode = 409;
    message = "A record with this value already exists";
    errors = [];
  }

  // Mongoose validation error
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Validation failed";

    errors = Object.values(err.errors).map(
      (error) => error.message
    );
  }

  // Invalid JWT
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token";
    errors = [];
  }

  // Expired JWT
  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired";
    errors = [];
  }

  // Ensure a valid HTTP error status
  if (
    !Number.isInteger(statusCode) ||
    statusCode < 400 ||
    statusCode > 599
  ) {
    statusCode = 500;
  }

  const isDevelopment =
    process.env.NODE_ENV === "development";

  if (statusCode >= 500) {
    console.error(err);

    if (!isDevelopment) {
      message = "Internal server error";
      errors = [];
    }
  }

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,

    ...(isDevelopment && {
      stack: err.stack,
    }),
  });
};
