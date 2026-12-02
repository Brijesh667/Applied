import { Router } from "express";
import {
  getAssistantStatus,
  resetAssistant,
  sendAssistantMessage,
} from "../controllers/assistant.controller.js";
import { isAuthenticated } from "../middleware/auth.js";
import {
  assistantDailyLimiter,
  assistantHourlyLimiter,
  assistantMinuteLimiter,
} from "../middleware/rateLimiters.js";
import { validate } from "../middleware/validate.js";
import { assistantMessageSchema } from "../validators/assistant.validators.js";

const router = Router();

router.use(isAuthenticated);

router.get("/status", getAssistantStatus);
router.post(
  "/message",
  validate(assistantMessageSchema),
  assistantMinuteLimiter,
  assistantHourlyLimiter,
  assistantDailyLimiter,
  sendAssistantMessage,
);
router.post("/reset", resetAssistant);

export default router;
