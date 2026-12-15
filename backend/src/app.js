
import "dotenv/config";

import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import ApiResponse from "./utils/ApiResponse.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

import {
  securityHeaders,
  apiLimiter,
} from "./middleware/securityMiddleware.js";

const app = express();

// Disable Express identification
app.disable("x-powered-by");

// Security headers
app.use(securityHeaders);

// Allowed frontend origins
const allowedOrigins = (
  process.env.CLIENT_URL || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// CORS configuration
app.use(
  cors({
    origin: allowedOrigins,

    methods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],

    allowedHeaders: [
      "Content-Type",
      "Authorization",
    ],
  })
);

// Development request logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Health check
app.use("/api/health", healthRoutes);

// Rate limiting for business APIs
app.use("/api", apiLimiter);

// Parse JSON requests
app.use(
  express.json({
    limit: "1mb",
  })
);

// Parse URL-encoded requests
app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

// Root route
app.get("/", (req, res) => {
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        name: "ApnaStore API",
        version: "1.0.0",
        healthCheck: "/api/health",
      },
      "Welcome to ApnaStore API"
    )
  );
});

// Future API routes
app.use("/api/auth", authRoutes);
// app.use("/api/products", productRoutes);
// app.use("/api/categories", categoryRoutes);
// app.use("/api/inventory", inventoryRoutes);
// app.use("/api/sales", salesRoutes);
// app.use("/api/customers", customerRoutes);
// app.use("/api/expenses", expenseRoutes);
app.use("/api/staff", staffRoutes);
// app.use("/api/settings", settingsRoutes);

// Unknown routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

export default app;
