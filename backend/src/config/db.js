
import mongoose from "mongoose";
import dns from "node:dns";

// Use Google DNS during local development
if (process.env.NODE_ENV === "development") {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI;
  const databaseName =
    process.env.DB_NAME || "apnastore";

  if (!mongoURI) {
    throw new Error("MONGODB_URI is missing");
  }

  mongoose.set("bufferCommands", false);

  const connection = await mongoose.connect(
    mongoURI,
    {
      dbName: databaseName,
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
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
