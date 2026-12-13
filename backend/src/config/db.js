
import mongoose from "mongoose";
import dns from "node:dns";
import dnsPromises from "node:dns/promises";

const connectDB = async () => {
    const mongoURI = process.env.MONGODB_URI;
    const databaseName =
        process.env.DB_NAME || "apnastore";

    if (!mongoURI) {
        throw new Error("MONGODB_URI is missing");
    }

    // Configure DNS for local development
    if (process.env.NODE_ENV === "development") {
        const dnsServers = [
            "8.8.8.8",
            "1.1.1.1",
        ];

        dns.setServers(dnsServers);
        dnsPromises.setServers(dnsServers);

        console.log(
            "DNS servers:",
            dnsPromises.getServers().join(", ")
        );
    }

    mongoose.set("bufferCommands", false);

    const connection = await mongoose.connect(
        mongoURI,
        {
            dbName: databaseName,
            serverSelectionTimeoutMS: 30000,
            connectTimeoutMS: 20000,
            maxPoolSize: 10,
        }
    );

    console.log("\nMongoDB connected successfully");

    console.log(
        `Host     : ${connection.connection.host}`
    );

    console.log(
        `Database : ${connection.connection.name}\n`
    );

    return connection;
};

mongoose.connection.on("disconnected", () => {
    console.warn("MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
    console.log("MongoDB reconnected");
});

mongoose.connection.on("error", (error) => {
    console.error("MongoDB error:", error.name);
});

export default connectDB;
