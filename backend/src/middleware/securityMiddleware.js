
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";

// Security headers
export const securityHeaders = helmet();

// General API rate limiter
export const apiLimiter = rateLimit({
  windowMs: Number(
    process.env.RATE_LIMIT_WINDOW_MS || 900000
  ),

  limit: Number(
    process.env.RATE_LIMIT_MAX_REQUESTS || 300
  ),

  standardHeaders: "draft-7",
  legacyHeaders: false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      statusCode: 429,
      message:
        "Too many requests. Please try again later.",
      errors: [],
    });
  },
});

// Authentication rate limiter
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  limit: 10,

  standardHeaders: "draft-7",
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      statusCode: 429,
      message:
        "Too many login attempts. Please try again later.",
      errors: [],
    });
  },
});
