import { ASSISTANT_CONTEXT_TTL_MS } from "../../config/constants.js";

/**
 * The assistant keeps only a tiny turn-to-turn context in the session. It is
 * not a chat transcript: just the pending draft, the last application id and
 * the last short result list.
 */
export function readAssistantMemory(session) {
  const stored = session?.assistant;
  const updatedAt = Number(stored?.updatedAt || 0);

  if (!stored || !updatedAt || Date.now() - updatedAt > ASSISTANT_CONTEXT_TTL_MS) {
    return {
      draft: null,
      lastApplicationId: null,
      lastResults: [],
      updatedAt: 0,
    };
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

export function saveAssistantMemory(session, memory) {
  if (!session) return;

  const lastResults = Array.isArray(memory?.lastResults)
    ? memory.lastResults.slice(0, 10)
    : [];

  session.assistant = {
    draft: memory?.draft || null,
    lastApplicationId: memory?.lastApplicationId || null,
    lastResults,
    updatedAt: Date.now(),
  };
}

export function clearAssistantMemory(session) {
  if (session?.assistant) {
    delete session.assistant;
  }
}

export default {
  readAssistantMemory,
  saveAssistantMemory,
  clearAssistantMemory,
};
