import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import config from "../config/env.js";
import { getRedis } from "../config/redis.js";
import {
  RESUME_REPARSE_LIMIT_PER_HOUR,
  JOB_SEARCH_LIMIT_PER_HOUR,
  JOB_TRACK_LIMIT_PER_HOUR,
  ASSISTANT_RATE_LIMIT_PER_MINUTE,
  ASSISTANT_RATE_LIMIT_PER_HOUR,
  ASSISTANT_RATE_LIMIT_PER_DAY,
} from "../config/constants.js";

// Redis-backed so limits are shared across API instances. If Redis has a
// hiccup, rate limiting fails open rather than taking the whole API down;
// authentication itself still fails closed.
function store(prefix) {
  return new RedisStore({
    prefix: `applied:rl:${prefix}:`,
    sendCommand: (...args) => {
      const redis = getRedis();
      if (!redis.isReady) {
        return Promise.reject(new Error("Redis is not ready"));
      }
      return redis.sendCommand(args);
    },
  });
}

const userKey = (req) =>
  String(req.user?._id || req.auth?.userId || ipKeyGenerator(req.ip));

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.authRateLimitMax || 10,
  message: { message: "Too many attempts, try again later" },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("auth"),
  passOnStoreError: true,
});

export const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Math.max(config.authRateLimitMax * 6, 60),
  message: { message: "Too many session refreshes, try again later" },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("refresh"),
  passOnStoreError: true,
});

export const resumeUploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  keyGenerator: userKey,
  message: { message: "Too many uploads, try again later" },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("resume-upload"),
  passOnStoreError: true,
});

export const resumeReparseLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: RESUME_REPARSE_LIMIT_PER_HOUR,
  keyGenerator: userKey,
  message: { message: "Too many reparse attempts, try again later" },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("resume-reparse"),
  passOnStoreError: true,
});

export const jobSearchLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: JOB_SEARCH_LIMIT_PER_HOUR,
  keyGenerator: userKey,
  message: { message: "Too many job search requests. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("job-search"),
  passOnStoreError: true,
});

export const jobTrackLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: JOB_TRACK_LIMIT_PER_HOUR,
  keyGenerator: userKey,
  message: { message: "Too many job track requests. Please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("job-track"),
  passOnStoreError: true,
});

export const assistantMinuteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: ASSISTANT_RATE_LIMIT_PER_MINUTE,
  keyGenerator: userKey,
  message: {
    message:
      "You are sending assistant messages too quickly. Wait a moment and try again.",
  },
  standardHeaders: false,
  legacyHeaders: false,
  store: store("assistant-minute"),
  passOnStoreError: true,
});

export const assistantHourlyLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: ASSISTANT_RATE_LIMIT_PER_HOUR,
  keyGenerator: userKey,
  message: { message: "Too many assistant messages this hour. Try again later." },
  standardHeaders: false,
  legacyHeaders: false,
  store: store("assistant-hour"),
  passOnStoreError: true,
});

export const assistantDailyLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: ASSISTANT_RATE_LIMIT_PER_DAY,
  keyGenerator: userKey,
  message: {
    message:
      `You have reached the daily assistant limit of ${ASSISTANT_RATE_LIMIT_PER_DAY} messages. Try again tomorrow.`,
  },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("assistant-day"),
  passOnStoreError: true,
});

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { message: "Too many requests, try again later" },
  standardHeaders: true,
  legacyHeaders: false,
  store: store("api"),
  passOnStoreError: true,
  skip: (req) =>
    Boolean(
      req.originalUrl?.startsWith("/api/auth") ||
        req.baseUrl === "/api/auth" ||
        req.path?.startsWith("/auth")
    ),
});

export default {
  authLimiter,
  refreshLimiter,
  resumeUploadLimiter,
  resumeReparseLimiter,
  jobSearchLimiter,
  jobTrackLimiter,
  assistantMinuteLimiter,
  assistantHourlyLimiter,
  assistantDailyLimiter,
  apiLimiter,
};
