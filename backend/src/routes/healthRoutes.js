
import { Router } from "express";
import mongoose from "mongoose";

import ApiResponse from "../utils/ApiResponse.js";

const router = Router();

router.get("/", async (req, res) => {
  let isDatabaseConnected = false;

  try {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.db.admin().command(
        { ping: 1 },
        { timeoutMS: 3000 }
      );

      isDatabaseConnected = true;
    }
  } catch {
    isDatabaseConnected = false;
  }

  const statusCode = isDatabaseConnected ? 200 : 503;

  return res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      {
        service: "ApnaStore API",

        status: isDatabaseConnected
          ? "running"
          : "degraded",

        database: {
          status: isDatabaseConnected
            ? "connected"
            : "disconnected",
        },

        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },

      isDatabaseConnected
        ? "ApnaStore backend is healthy"
        : "Database is currently unavailable"
    )
  );
});

export default router;
