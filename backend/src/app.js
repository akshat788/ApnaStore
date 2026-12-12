
import "dotenv/config";

import express from "express";
import cors from "cors";
import morgan from "morgan";

import healthRoutes from "./routes/healthRoutes.js";

import ApiResponse from "./utils/ApiResponse.js";

import {
  notFound,
  errorHandler,
} from "./middleware/errorMiddleware.js";

const app = express();

// Disable Express identification header
app.disable("x-powered-by");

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

// Parse incoming JSON requests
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

// Request logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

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

// API routes
app.use("/api/health", healthRoutes);

// Future API routes
// app.use("/api/auth", authRoutes);
// app.use("/api/products", productRoutes);
// app.use("/api/categories", categoryRoutes);
// app.use("/api/inventory", inventoryRoutes);
// app.use("/api/sales", salesRoutes);
// app.use("/api/customers", customerRoutes);
// app.use("/api/expenses", expenseRoutes);
// app.use("/api/settings", settingsRoutes);

// Handle unknown routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);

export default app;
