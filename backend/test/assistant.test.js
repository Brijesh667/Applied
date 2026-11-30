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
  toolDeclarations,
} from "../src/services/assistant/schemas.js";
import { executeTool } from "../src/services/assistant/tools.js";
import { buildSystemPrompt, buildUserContent } from "../src/services/assistant/prompt.js";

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

test("assistant memory: stores only the compact context and expires it", () => {
  const session = {};
  saveAssistantMemory(session, {
    draft: { companyName: "Digital Ipsum" },
    lastApplicationId: "abc",
    lastResults: [{ id: "1", companyName: "A", role: "B" }],
  });

  const memory = readAssistantMemory(session);
  assert.equal(memory.draft.companyName, "Digital Ipsum");
  assert.equal(memory.lastApplicationId, "abc");
  assert.equal(memory.lastResults.length, 1);

  session.assistant.updatedAt = Date.now() - 31 * 60 * 1000;
  const expired = readAssistantMemory(session);
  assert.equal(expired.draft, null);
  assert.equal(expired.lastApplicationId, null);

  clearAssistantMemory(session);
  assert.equal(session.assistant, undefined);
});

test("assistant tools: all eight declarations are exposed", () => {
  assert.deepEqual(
    toolDeclarations.map((tool) => tool.name).sort(),
    [
      "add_reply",
      "complete_reply",
      "find_applications",
      "get_application",
      "get_overview",
      "get_resume_profile",
      "save_application",
      "update_application",
    ],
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
