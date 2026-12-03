import { getOpenCodeAssistantClient } from "../ai/clients.js";
import config from "../../config/env.js";
import {
  ASSISTANT_MAX_OUTPUT_TOKENS,
  ASSISTANT_MAX_TOOL_CALLS_PER_ROUND,
  ASSISTANT_MAX_TOOL_ROUNDS,
  ASSISTANT_SCOPE_REFUSAL,
} from "../../config/constants.js";
import { executeTool } from "./tools.js";
import { assistantTools } from "./schemas.js";
import { buildSystemPrompt, buildUserContent } from "./prompt.js";

function cleanReply(value) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 4000);
}

function fallbackReply(actions) {
  const action = actions[actions.length - 1];
  if (!action) {
    return "I couldn't find anything for that. Try rephrasing.";
  }

  switch (action.type) {
    case "application_created":
      return `Saved ${action.companyName} — ${action.role}.`;
    case "application_exists":
      return `${action.companyName} — ${action.role} is already saved.`;
    case "application_updated":
      return `Updated ${action.companyName} — ${action.role}.`;
    case "reply_added":
      return `Added the reply to ${action.companyName}.`;
    case "reply_completed":
      return `Marked the reply done for ${action.companyName}.`;
    default:
      return "Done.";
  }
}

function parseToolArguments(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function stringifyToolResponse(value) {
  try {
    return JSON.stringify(value ?? {});
  } catch {
    return JSON.stringify({ error: "Tool response could not be serialized" });
  }
}

/**
 * Runs one assistant turn with a bounded OpenCode (OpenAI-compatible) tool loop.
 *
 * @param {Object} params
 * @param {string} params.userId
 * @param {string} params.userName
 * @param {Object} params.memory Mutable session memory
 * @param {string} params.message Current user message only
 * @param {Object} params.clientContext Route/timezone hints from the client
 * @param {string} [params.sessionId] Stable conversation id for OpenCode routing
 * @returns {Promise<{reply: string, actions: Array}>}
 */
export async function runAssistant({
  userId,
  userName,
  memory,
  message,
  clientContext,
  sessionId,
}) {
  const client = getOpenCodeAssistantClient();
  const model = config.opencodeModel || "deepseek-v4.1-flash";
  const messages = [
    {
      role: "system",
      content: buildSystemPrompt({
        userName,
        timezone: clientContext?.timezone,
      }),
    },
    {
      role: "user",
      content: buildUserContent({
        message,
        memory,
        clientContext,
      }),
    },
  ];
  const actions = [];
  let usedTools = 0;

  try {
    for (let round = 0; round < ASSISTANT_MAX_TOOL_ROUNDS; round += 1) {
      const response = await client.chat.completions.create(
        {
          model,
          messages,
          tools: assistantTools,
          tool_choice: "auto",
          temperature: 0.2,
          max_tokens: ASSISTANT_MAX_OUTPUT_TOKENS,
        },
        {
          headers: {
            "x-opencode-session": sessionId || String(userId),
          },
        },
      );

      const assistantMessage = response.choices?.[0]?.message;
      const calls = (assistantMessage?.tool_calls || [])
        .slice(0, ASSISTANT_MAX_TOOL_CALLS_PER_ROUND)
        .map((call, index) => ({
          ...call,
          id: call.id || `call_${round}_${index}`,
        }));

      if (calls.length === 0) {
        if (usedTools === 0) {
          return { reply: ASSISTANT_SCOPE_REFUSAL, actions: [] };
        }
        const reply =
          cleanReply(assistantMessage?.content) || fallbackReply(actions);
        return { reply, actions };
      }

      messages.push({
        role: "assistant",
        content: assistantMessage?.content ?? null,
        tool_calls: calls,
        ...(assistantMessage?.reasoning_content
          ? { reasoning_content: assistantMessage.reasoning_content }
          : {}),
      });

      for (const call of calls) {
        usedTools += 1;
        const name = call.function?.name;
        const args = parseToolArguments(call.function?.arguments);
        const result = await executeTool(name, args, {
          userId,
          userName,
          memory,
          clientContext,
        });

        if (Array.isArray(result.actions) && result.actions.length > 0) {
          actions.push(...result.actions);
        }

        messages.push({
          role: "tool",
          tool_call_id: call.id,
          content: stringifyToolResponse(result.toolResponse),
        });
      }
    }
  } catch (error) {
    // If a tool already changed the database, report that success instead of
    // losing it behind a later model error.
    if (actions.length > 0) {
      return { reply: fallbackReply(actions), actions };
    }
    throw error;
  }

  if (usedTools === 0) {
    return { reply: ASSISTANT_SCOPE_REFUSAL, actions: [] };
  }

  return {
    reply:
      fallbackReply(actions) ||
      "I couldn't finish that in one go. Try asking again with a shorter message.",
    actions,
  };
}

export { parseToolArguments };
export default runAssistant;
