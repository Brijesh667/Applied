import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import cookieParser from "cookie-parser";
import config from "./config/env.js";
import { getRedis } from "./config/redis.js";
import authRoutes from "./routes/auth.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import resumeRoutes from "./routes/resume.routes.js";
import statsRoutes from "./routes/stats.routes.js";
import jobRoutes from "./routes/job.routes.js";
import assistantRoutes from "./routes/assistant.routes.js";
import { apiLimiter } from "./middleware/rateLimiters.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();

app.set("query parser", "extended");
app.set("trust proxy", config.trustProxy);

// Middlewares
app.use(helmet());
app.use(morgan("dev"));
app.use(
  cors({
    origin: config.clientUrls,
    credentials: true,
    exposedHeaders: ["Content-Disposition"],
  })
);
// 64kb leaves room for a pasted job post without opening every route to
// unbounded payloads; validators still cap individual fields.
app.use(express.json({ limit: "64kb" }));
app.use(cookieParser());

// Routes
// Health check route (excluded from apiLimiter)
app.get("/api/health", async (_req, res) => {
  const redis = getRedis();
  if (!redis.isReady) {
    return res.status(503).json({ status: "degraded", redis: "down" });
  }
  try {
    await redis.ping();
    return res.status(200).json({ status: "ok", redis: "up" });
  } catch {
    return res.status(503).json({ status: "degraded", redis: "down" });
  }
});

// General API rate limiter for all other /api routes
app.use("/api", apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/resumes", resumeRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/assistant", assistantRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Centralized error handling middleware
app.use(errorHandler);

export default app;
