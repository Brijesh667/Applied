import test from "node:test";
import assert from "node:assert/strict";

import {
  assistantMessageSchema,
} from "../src/validators/assistant.validators.js";
import {
  readAssistantMemory,
  saveAssistantMemory,
  clearAssistantMemory,
} from "../src/services/assistant/memory.js";
import {
  assistantTools,
} from "../src/services/assistant/schemas.js";
import { executeTool } from "../src/services/assistant/tools.js";
import { buildSystemPrompt, buildUserContent } from "../src/services/assistant/prompt.js";
import { getScopeRejection } from "../src/services/assistant/scope.js";
import { ASSISTANT_SCOPE_REFUSAL } from "../src/config/constants.js";

test("assistant scope: blocks casual, coding and resume requests", () => {
  assert.equal(getScopeRejection({ message: "Hey" }), ASSISTANT_SCOPE_REFUSAL);
  assert.equal(
    getScopeRejection({ message: "How are you?" }),
    ASSISTANT_SCOPE_REFUSAL,
  );
  assert.equal(
    getScopeRejection({ message: "Solve this coding problem for me" }),
    ASSISTANT_SCOPE_REFUSAL,
  );
  assert.equal(
    getScopeRejection({ message: "What is on my resume?" }),
    ASSISTANT_SCOPE_REFUSAL,
  );

  assert.equal(
    getScopeRejection({ message: "What is due this week?" }),
    null,
  );
  assert.equal(getScopeRejection({ message: "Show my offers." }), null);
  assert.equal(
    getScopeRejection({
      message:
        "Senior Frontend Engineer at Acme, Bengaluru. Apply by 8 Dec. Responsibilities: React and TypeScript.",
    }),
    null,
  );
  assert.equal(
    getScopeRejection({
      message: "Acme",
      memory: { draft: { companyName: "Acme" } },
    }),
    null,
  );
});

test("assistant validator: accepts a long pasted post and trims it", () => {
  const parsed = assistantMessageSchema.safeParse({
    message: "  Digital Ipsum internship  ",
    context: { path: "/applications", timezone: "Asia/Kolkata" },
  });
  assert.equal(parsed.success, true);
  assert.equal(parsed.data.message, "Digital Ipsum internship");
  assert.equal(parsed.data.context.applicationId, null);
});

test("assistant validator: rejects empty and oversized messages", () => {
  assert.equal(assistantMessageSchema.safeParse({ message: "   " }).success, false);
  assert.equal(
    assistantMessageSchema.safeParse({ message: "x".repeat(20001) }).success,
    false,
  );
});

function createFakeRedis() {
  const store = new Map();
  return {
    store,
    async get(key) {
      return store.get(key) ?? null;
    },
    async set(key, value) {
      store.set(key, value);
      return "OK";
    },
    async del(key) {
      return store.delete(key) ? 1 : 0;
    },
  };
}

test("assistant memory: stores only the compact context and expires it", async () => {
  const redis = createFakeRedis();
  const sessionId = "session-1";

  await saveAssistantMemory(redis, sessionId, {
    draft: { companyName: "Digital Ipsum" },
    lastApplicationId: "abc",
    lastResults: [{ id: "1", companyName: "A", role: "B" }],
  });

  const memory = await readAssistantMemory(redis, sessionId);
  assert.equal(memory.draft.companyName, "Digital Ipsum");
  assert.equal(memory.lastApplicationId, "abc");
  assert.equal(memory.lastResults.length, 1);

  const [key] = [...redis.store.keys()];
  const stored = JSON.parse(redis.store.get(key));
  stored.updatedAt = Date.now() - 31 * 60 * 1000;
  redis.store.set(key, JSON.stringify(stored));

  const expired = await readAssistantMemory(redis, sessionId);
  assert.equal(expired.draft, null);
  assert.equal(expired.lastApplicationId, null);

  await clearAssistantMemory(redis, sessionId);
  assert.equal(await redis.get(key), null);
});

test("assistant tools: all seven application tools are exposed", () => {
  assert.deepEqual(
    assistantTools.map((tool) => tool.function.name).sort(),
    [
      "add_reply",
      "complete_reply",
      "find_applications",
      "get_application",
      "get_overview",
      "save_application",
      "update_application",
    ],
  );
  assert.ok(
    assistantTools.every(
      (tool) =>
        tool.type === "function" &&
        tool.function.parameters?.type === "object",
    ),
  );
});

test("assistant prompt: includes the current message context and no history", () => {
  const prompt = buildSystemPrompt({
    userName: "Brijesh",
    timezone: "Asia/Kolkata",
  });
  assert.match(prompt, /save_application/);
  assert.match(prompt, /Never invent/);
  assert.match(prompt, /APPLY BY/);
  assert.match(prompt, /SCOPE/);
  assert.match(prompt, /cover letters/);

  const content = buildUserContent({
    message: "Digital Ipsum internship",
    memory: { draft: { companyName: "Digital Ipsum" }, lastResults: [] },
    clientContext: { timezone: "Asia/Kolkata", path: "/applications" },
  });
  assert.match(content, /Digital Ipsum internship/);
  assert.match(content, /pendingDraft/);
  assert.doesNotMatch(content, /previous messages/i);
});

test("assistant tools: unknown and invalid calls return a safe error", async () => {
  const unknown = await executeTool("drop_database", {}, {
    userId: "507f1f77bcf86cd799439011",
    memory: {},
  });
  assert.equal(unknown.toolResponse.ok, false);

  const invalid = await executeTool("add_reply", { type: "meeting" }, {
    userId: "507f1f77bcf86cd799439011",
    memory: {},
  });
  assert.equal(invalid.toolResponse.ok, false);
  assert.ok(invalid.toolResponse.error);
});
