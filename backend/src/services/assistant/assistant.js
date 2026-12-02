import { createPartFromFunctionResponse } from "@google/genai";
import { getGoogleAssistantClient } from "../ai/clients.js";
import config from "../../config/env.js";
import {
  ASSISTANT_MAX_OUTPUT_TOKENS,
  ASSISTANT_MAX_TOOL_CALLS_PER_ROUND,
  ASSISTANT_MAX_TOOL_ROUNDS,
  ASSISTANT_SCOPE_REFUSAL,
} from "../../config/constants.js";
import { executeTool } from "./tools.js";
import { toolDeclarations } from "./schemas.js";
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

/**
 * Runs one assistant turn with a bounded Gemini tool loop.
 *
 * @param {Object} params
 * @param {string} params.userId
 * @param {string} params.userName
 * @param {Object} params.memory Mutable session memory
 * @param {string} params.message Current user message only
 * @param {Object} params.clientContext Route/timezone hints from the client
 * @returns {Promise<{reply: string, actions: Array}>}
 */
export async function runAssistant({
  userId,
  userName,
  memory,
  message,
  clientContext,
}) {
  const client = getGoogleAssistantClient();
  const model = config.googleModel || "gemini-2.5-flash";
  const contents = [
    {
      role: "user",
      parts: [
        {
          text: buildUserContent({
            message,
            memory,
            clientContext,
          }),
        },
      ],
    },
  ];
  const actions = [];
  let usedTools = 0;

  try {
    for (let round = 0; round < ASSISTANT_MAX_TOOL_ROUNDS; round += 1) {
      const response = await client.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildSystemPrompt({
            userName,
            timezone: clientContext?.timezone,
          }),
          temperature: 0.2,
          maxOutputTokens: ASSISTANT_MAX_OUTPUT_TOKENS,
          tools: [{ functionDeclarations: toolDeclarations }],
        },
      });

      const calls = (response.functionCalls || []).slice(
        0,
        ASSISTANT_MAX_TOOL_CALLS_PER_ROUND,
      );

      if (calls.length === 0) {
        if (usedTools === 0) {
          return { reply: ASSISTANT_SCOPE_REFUSAL, actions: [] };
        }
        const reply = cleanReply(response.text) || fallbackReply(actions);
        return { reply, actions };
      }

      const modelContent = response.candidates?.[0]?.content;
      if (modelContent) {
        contents.push(modelContent);
      } else {
        contents.push({
          role: "model",
          parts: calls.map((call) => ({ functionCall: call })),
        });
      }

      const functionResponses = [];
      for (let index = 0; index < calls.length; index += 1) {
        const call = calls[index];
        usedTools += 1;
        const result = await executeTool(call.name, call.args || {}, {
          userId,
          userName,
          memory,
          clientContext,
        });

        if (Array.isArray(result.actions) && result.actions.length > 0) {
          actions.push(...result.actions);
        }

        functionResponses.push(
          createPartFromFunctionResponse(
            call.id || `${call.name}-${index}`,
            call.name,
            result.toolResponse,
          ),
        );
      }

      contents.push({ role: "user", parts: functionResponses });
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

export default runAssistant;
