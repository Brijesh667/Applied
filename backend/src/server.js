import config from "./config/env.js";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { connectRedis, disconnectRedis } from "./config/redis.js";

let server;

const startServer = async () => {
  await connectDB();
  await connectRedis();

  // Import the app only after Redis is connected. The rate limiter stores
  // upload their Lua scripts during construction, so they need a live client.
  const { default: app } = await import("./app.js");

  server = app.listen(config.port, "0.0.0.0", () => {
    console.log(`Server running on port ${config.port} (${config.nodeEnv} mode)`);
    console.log(`Trust proxy: ${config.trustProxy} hop(s)`);
  });
};

const gracefulShutdown = async (signal, exitCode = 0) => {
  console.log(`Received ${signal}. Starting graceful shutdown...`);

  if (server) {
    await new Promise((resolve) => {
      server.close(() => {
        console.log("HTTP server closed.");
        resolve();
      });
    });
  }

  try {
    await disconnectRedis();
    console.log("Redis connection closed.");
  } catch (err) {
    console.error("Error closing Redis connection:", err);
  }

  try {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
  } catch (err) {
    console.error("Error closing MongoDB connection:", err);
  }

  process.exit(exitCode);
};

process.on("SIGINT", () => gracefulShutdown("SIGINT", 0));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM", 0));

process.on("uncaughtException", async (err) => {
  console.error("Uncaught Exception:", err);
  await gracefulShutdown("uncaughtException", 1);
});

process.on("unhandledRejection", async (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  await gracefulShutdown("unhandledRejection", 1);
});

startServer().catch(async (err) => {
  console.error("Failed to start server:", err.message);
  await gracefulShutdown("startup", 1);
});
