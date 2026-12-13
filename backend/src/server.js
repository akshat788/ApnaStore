
import "dotenv/config";
import mongoose from "mongoose";
import validateEnv from "./config/env.js";
import app from "./app.js";
import connectDB from "./config/db.js";
import "./models/index.js";

const PORT = Number(process.env.PORT || 5000);

let server;
let isShuttingDown = false;

const startServer = async () => {
    try {
        validateEnv();
        if (
            !Number.isInteger(PORT) ||
            PORT < 1 ||
            PORT > 65535
        ) {
            throw new Error("Invalid server port");
        }

        await connectDB();

        server = app.listen(PORT, "0.0.0.0", () => {
            console.log("====================================");
            console.log("       ApnaStore Backend API");
            console.log("====================================");
            console.log(`Environment : ${process.env.NODE_ENV}`);
            console.log(`Port        : ${PORT}`);
            console.log(`Server      : http://localhost:${PORT}`);
            console.log(`Health      : http://localhost:${PORT}/api/health`);
            console.log(`Database    : ${mongoose.connection.name}`);
            console.log("Status      : Running");
            console.log("====================================");
        });

        server.on("error", async (error) => {
            console.error(
                "Server error:",
                error.code || error.name
            );

            try {
                await mongoose.disconnect();
            } finally {
                process.exit(1);
            }
        });
    } catch (error) {
        console.error("Failed to start ApnaStore backend:");
        console.error("Error type:", error.name);
        console.error(
            "Error message:",
            error.message.replace(
                /mongodb(?:\+srv)?:\/\/[^\s]+/gi,
                "[REDACTED_URI]"
            )
        );

        process.exit(1);
    }
};

const shutdown = async (signal) => {
    if (isShuttingDown) return;

    isShuttingDown = true;

    console.log(`\n${signal} received`);
    console.log("Closing ApnaStore backend...");

    const timeout = setTimeout(() => {
        process.exit(1);
    }, 10000);

    timeout.unref();

    try {
        if (server) {
            await new Promise((resolve, reject) => {
                server.close((error) => {
                    if (error) reject(error);
                    else resolve();
                });
            });
        }

        await mongoose.disconnect();

        clearTimeout(timeout);

        console.log("MongoDB connection closed");
        console.log("Server closed successfully");

        process.exit(0);
    } catch (error) {
        clearTimeout(timeout);
        console.error("Shutdown error:", error.name);
        process.exit(1);
    }
};

process.once("SIGINT", () => shutdown("SIGINT"));
process.once("SIGTERM", () => shutdown("SIGTERM"));

startServer();
