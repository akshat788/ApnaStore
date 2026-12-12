
import "dotenv/config";

import app from "./app.js";

const PORT = Number(process.env.PORT || 5000);

if (
  !Number.isInteger(PORT) ||
  PORT < 1 ||
  PORT > 65535
) {
  console.error("Invalid server port");
  process.exit(1);
}

// Start HTTP server
const server = app.listen(
  PORT,
  "0.0.0.0",
  () => {
    console.log("");
    console.log("====================================");
    console.log("       ApnaStore Backend API");
    console.log("====================================");
    console.log(
      `Environment : ${process.env.NODE_ENV || "development"}`
    );
    console.log(`Port        : ${PORT}`);
    console.log(`Server      : http://localhost:${PORT}`);
    console.log(`Health      : http://localhost:${PORT}/api/health`);
    console.log("Status      : Running");
    console.log("====================================");
    console.log("");
  }
);

// Handle server startup errors
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(
      `Port ${PORT} is already in use`
    );
  } else {
    console.error("Server error:", error.message);
  }

  process.exit(1);
});

// Graceful shutdown
const shutdown = (signal) => {
  console.log(`\n${signal} received`);
  console.log("Closing ApnaStore server...");

  const timeout = setTimeout(() => {
    process.exit(1);
  }, 10000);

  timeout.unref();

  server.close((error) => {
    clearTimeout(timeout);

    if (error) {
      console.error(error);
      process.exit(1);
    }

    console.log("Server closed successfully");
    process.exit(0);
  });
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));
