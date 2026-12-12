
import { Router } from "express";
import ApiResponse from "../utils/ApiResponse.js";

const router = Router();

router.get("/", (req, res) => {
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        service: "ApnaStore API",
        status: "running",
        environment:
          process.env.NODE_ENV || "development",
        uptime: Math.floor(process.uptime()),
        timestamp: new Date().toISOString(),
      },
      "ApnaStore backend is running"
    )
  );
});

export default router;
