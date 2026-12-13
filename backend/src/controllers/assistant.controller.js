import config from "../config/env.js";
import { getRedis } from "../config/redis.js";
import {
  classifyAiError,
  isAssistantConfigured,
} from "../services/ai/clients.js";
import { runAssistant } from "../services/assistant/assistant.js";
import { getScopeRejection } from "../services/assistant/scope.js";
import {
  clearAssistantMemory,
  readAssistantMemory,
  saveAssistantMemory,
} from "../services/assistant/memory.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAssistantStatus = asyncHandler(async (_req, res) => {
  return res.status(200).json({
    available: isAssistantConfigured(),
    provider: "opencode",
    model: config.opencodeModel || "deepseek-v4.1-flash",
  });
});

export const sendAssistantMessage = asyncHandler(async (req, res) => {
  if (!isAssistantConfigured()) {
    return res.status(503).json({
      message:
        "The assistant is not configured. Add OPENCODE_API_KEY on the server.",
    });
  }

  const { message, context } = req.body;
  const redis = getRedis();
  const sessionId = req.auth.sessionId;
  const memory = await readAssistantMemory(redis, sessionId);
  const scopeReply = getScopeRejection({ message, memory });

  if (scopeReply) {
    return res.status(200).json({ reply: scopeReply, actions: [] });
  }

  try {
    const result = await runAssistant({
      userId: req.user._id,
      userName: req.user?.name || "the user",
      memory,
      message,
      clientContext: context,
      sessionId,
    });

    await saveAssistantMemory(redis, sessionId, memory);

    return res.status(200).json({
      reply: result.reply,
      actions: result.actions,
    });
  } catch (error) {
    const category = classifyAiError(error);
    console.error(
      `Assistant request failed: category=${category} status=${
        error.status || error.statusCode || "none"
      }`,
    );

    if (category === "unavailable") {
      return res.status(503).json({
        message: "The assistant is not configured or the API key is invalid.",
      });
    }
    if (category === "quota") {
      return res.status(429).json({
        message: "The assistant is busy right now. Try again in a minute.",
      });
    }
    if (category === "timeout") {
      return res.status(504).json({
        message: "The assistant took too long. Try a shorter message.",
      });
    }

    return res.status(502).json({
      message: "The assistant could not complete that. Try again.",
    });
  }
});

export const resetAssistant = asyncHandler(async (req, res) => {
  await clearAssistantMemory(getRedis(), req.auth.sessionId);
  return res.status(200).json({ ok: true });
});

export default {
  getAssistantStatus,
  sendAssistantMessage,
  resetAssistant,
};
