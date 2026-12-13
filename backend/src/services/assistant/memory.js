import { ASSISTANT_CONTEXT_TTL_MS } from "../../config/constants.js";

const MEMORY_PREFIX = "applied:assistant:mem:";

function memoryKey(sessionId) {
  return `${MEMORY_PREFIX}${sessionId}`;
}

function emptyMemory() {
  return {
    draft: null,
    lastApplicationId: null,
    lastResults: [],
    updatedAt: 0,
  };
}

/**
 * The assistant keeps only a tiny turn-to-turn context in Redis. It is not a
 * chat transcript: just the pending draft, the last application id and the
 * last short result list. Redis TTL handles expiry; the timestamp check keeps
 * a stale value from being used if the process clock or TTL drifts.
 */
export async function readAssistantMemory(redis, sessionId) {
  if (!redis || !sessionId || redis.isReady === false) return emptyMemory();

  const raw = await redis.get(memoryKey(sessionId));
  if (!raw) return emptyMemory();

  let stored;
  try {
    stored = JSON.parse(raw);
  } catch {
    return emptyMemory();
  }

  const updatedAt = Number(stored?.updatedAt || 0);
  if (!updatedAt || Date.now() - updatedAt > ASSISTANT_CONTEXT_TTL_MS) {
    return emptyMemory();
  }

  return {
    draft: stored.draft || null,
    lastApplicationId: stored.lastApplicationId || null,
    lastResults: Array.isArray(stored.lastResults)
      ? stored.lastResults.slice(0, 10)
      : [],
    updatedAt,
  };
}

export async function saveAssistantMemory(redis, sessionId, memory) {
  if (!redis || !sessionId || redis.isReady === false) return;

  const lastResults = Array.isArray(memory?.lastResults)
    ? memory.lastResults.slice(0, 10)
    : [];

  const stored = {
    draft: memory?.draft || null,
    lastApplicationId: memory?.lastApplicationId || null,
    lastResults,
    updatedAt: Date.now(),
  };

  await redis.set(memoryKey(sessionId), JSON.stringify(stored), {
    PX: ASSISTANT_CONTEXT_TTL_MS,
  });
}

export async function clearAssistantMemory(redis, sessionId) {
  if (!redis || !sessionId || redis.isReady === false) return;
  await redis.del(memoryKey(sessionId));
}

export default {
  readAssistantMemory,
  saveAssistantMemory,
  clearAssistantMemory,
};
