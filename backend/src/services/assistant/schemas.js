import { z } from "zod";
import {
  LIMITS,
  PAY_TYPES,
  REPLY_TYPES,
  STATUSES,
} from "../../config/constants.js";

const applicationId = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{24}$/i, "Invalid application id")
  .describe("MongoDB application id");

const replyId = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{24}$/i, "Invalid reply id")
  .describe("MongoDB reply id inside the application");

const isoDate = z
  .string()
  .trim()
  .min(4)
  .max(40)
  .describe("ISO 8601 date or date-time, e.g. 2026-11-30T10:00:00.000Z");

const skills = z
  .array(z.string().trim().min(1).max(60))
  .max(30)
  .describe("Skill names exactly as they appear in the post");

export const saveApplicationArgs = z
  .object({
    fresh: z
      .boolean()
      .optional()
      .describe(
        "Set true only when the user pasted a new job post that is not a follow-up to the pending draft.",
      ),
    companyName: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .optional()
      .describe("Company or organisation name"),
    role: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .optional()
      .describe("Short role title, for example Web Development Intern"),
    appliedFrom: z
      .string()
      .trim()
      .max(60)
      .optional()
      .describe(
        "Where the application came from: LinkedIn, Internshala, Naukri, Company Website, Referral or Other",
      ),
    payType: z
      .enum(PAY_TYPES)
      .optional()
      .describe("yearly, monthly or onetime"),
    payAmount: z
      .number()
      .finite()
      .min(0)
      .max(LIMITS.payMax)
      .optional()
      .describe("Pay amount in INR. For a range use the lower bound."),
    duration: z
      .string()
      .trim()
      .max(60)
      .optional()
      .describe("Duration such as 6 Months, 12 weeks or Not set"),
    skills: skills.optional(),
    description: z
      .string()
      .trim()
      .max(1200)
      .optional()
      .describe("One or two short sentences about the work"),
    notes: z
      .string()
      .trim()
      .max(800)
      .optional()
      .describe(
        "Extra facts such as work from home, stipend range, apply-by date and experience",
      ),
    jobLink: z
      .string()
      .trim()
      .max(500)
      .optional()
      .describe("Original job URL if the pasted text contains one"),
    status: z
      .enum(STATUSES)
      .optional()
      .describe("Defaults to applied"),
    appliedDate: isoDate.optional(),
  })
  .strict();

export const findApplicationsArgs = z
  .object({
    query: z
      .string()
      .trim()
      .max(120)
      .optional()
      .describe("Company or role text to search for"),
    status: z.enum(STATUSES).optional(),
    appliedFrom: z.string().trim().max(60).optional(),
    replied: z.boolean().optional(),
    due: z
      .enum(["overdue", "week", "next14"])
      .optional()
      .describe("Filter by pending reply deadlines"),
    limit: z.number().int().min(1).max(10).optional(),
  })
  .strict();

export const getApplicationArgs = z
  .object({
    applicationId: applicationId.optional(),
    company: z.string().trim().max(120).optional(),
    role: z.string().trim().max(120).optional(),
  })
  .strict();

export const getOverviewArgs = z.object({}).strict();

export const getResumeProfileArgs = z
  .object({
    resumeId: z
      .string()
      .trim()
      .regex(/^[a-f0-9]{24}$/i, "Invalid resume id")
      .optional(),
  })
  .strict();

export const updateApplicationArgs = z
  .object({
    applicationId: applicationId.optional(),
    company: z
      .string()
      .trim()
      .max(120)
      .optional()
      .describe("Company used to find the application when no id is known"),
    role: z
      .string()
      .trim()
      .max(120)
      .optional()
      .describe("Role used to find the application when no id is known"),
    companyName: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .optional()
      .describe("New company name to set"),
    newRole: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .optional()
      .describe("New role title to set"),
    appliedFrom: z.string().trim().max(60).optional(),
    payType: z.enum(PAY_TYPES).optional(),
    payAmount: z.number().finite().min(0).max(LIMITS.payMax).optional(),
    duration: z.string().trim().max(60).optional(),
    skills: skills.optional(),
    description: z.string().trim().max(1200).optional(),
    notes: z.string().trim().max(800).optional(),
    jobLink: z.string().trim().max(500).optional(),
    status: z.enum(STATUSES).optional(),
    appliedDate: isoDate.optional(),
  })
  .strict();

export const addReplyArgs = z
  .object({
    applicationId: applicationId.optional(),
    company: z.string().trim().max(120).optional(),
    role: z.string().trim().max(120).optional(),
    type: z.enum(REPLY_TYPES),
    receivedDate: isoDate.optional(),
    deadline: isoDate.optional(),
    notes: z.string().trim().max(800).optional(),
  })
  .strict();

export const completeReplyArgs = z
  .object({
    applicationId: applicationId.optional(),
    replyId: replyId.optional(),
    company: z.string().trim().max(120).optional(),
    role: z.string().trim().max(120).optional(),
  })
  .strict();

function cleanJsonSchema(schema) {
  if (!schema || typeof schema !== "object") return schema;
  const next = Array.isArray(schema) ? [] : {};

  for (const [key, value] of Object.entries(schema)) {
    if (key === "$schema" || key === "additionalProperties") continue;
    next[key] = cleanJsonSchema(value);
  }

  return next;
}

function declaration(name, description, schema) {
  if (!schema) {
    return { name, description, parametersJsonSchema: { type: "object", properties: {} } };
  }
  return {
    name,
    description,
    parametersJsonSchema: cleanJsonSchema(z.toJSONSchema(schema)),
  };
}

export const toolDeclarations = [
  declaration(
    "save_application",
    "Create an application from a pasted job post. Pass every field you can extract. If company or role is missing the tool returns the missing fields and keeps a draft for the next message. Set fresh=true for a new job post.",
    saveApplicationArgs,
  ),
  declaration(
    "find_applications",
    "Search the signed-in user's applications by company or role, status, platform, replied state or pending deadline window. Returns a short list with ids.",
    findApplicationsArgs,
  ),
  declaration(
    "get_application",
    "Read one application and its replies. Use an id, or a company and/or role when the user names it.",
    getApplicationArgs,
  ),
  declaration(
    "get_overview",
    "Read the user's totals, status counts, pending deadlines, platforms and recent attention items.",
    getOverviewArgs,
  ),
  declaration(
    "get_resume_profile",
    "Read the user's resume skills, role titles, experience and location preference. Never returns the full resume text.",
    getResumeProfileArgs,
  ),
  declaration(
    "update_application",
    "Change fields on an existing application. Resolve the application by id, or by company/role, then update only the fields the user asked for.",
    updateApplicationArgs,
  ),
  declaration(
    "add_reply",
    "Add an assessment, assignment, interview, offer, rejection or other reply with an optional deadline and notes. Status is derived automatically.",
    addReplyArgs,
  ),
  declaration(
    "complete_reply",
    "Mark the nearest pending reply, or a specific reply, as done. Status is derived automatically.",
    completeReplyArgs,
  ),
];

export default {
  saveApplicationArgs,
  findApplicationsArgs,
  getApplicationArgs,
  getOverviewArgs,
  getResumeProfileArgs,
  updateApplicationArgs,
  addReplyArgs,
  completeReplyArgs,
  toolDeclarations,
};
