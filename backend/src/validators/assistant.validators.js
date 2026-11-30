import { z } from "zod";
import { ASSISTANT_MAX_INPUT_CHARS } from "../config/constants.js";

const contextSchema = z
  .object({
    path: z.string().trim().max(120).optional().default("/"),
    applicationId: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{24}$/i, "Invalid application id")
      .nullable()
      .optional()
      .default(null),
    timezone: z.string().trim().max(64).optional().default("UTC"),
  })
  .strip();

export const assistantMessageSchema = z
  .object({
    message: z
      .string({ message: "Message is required" })
      .trim()
      .min(1, "Message is required")
      .max(
        ASSISTANT_MAX_INPUT_CHARS,
        `Message cannot exceed ${ASSISTANT_MAX_INPUT_CHARS} characters`,
      ),
    context: contextSchema.optional().default({}),
  })
  .strip();

export default assistantMessageSchema;
