import Application from "../../models/Application.js";
import Resume from "../../models/Resume.js";
import {
  LIMITS,
  TRACK_DEFAULT_DURATION,
} from "../../config/constants.js";
import {
  createApplicationSchema,
  updateApplicationSchema,
} from "../../validators/application.validators.js";
import { createReplySchema } from "../../validators/reply.validators.js";
import { deriveStatus } from "../../utils/deriveStatus.js";
import { escapeRegex } from "../../utils/escapeRegex.js";
import { formatSkillsUnderLimit } from "../jobs/jobToApplication.js";
import { buildStats } from "../statsService.js";
import {
  addReplyArgs,
  completeReplyArgs,
  findApplicationsArgs,
  getApplicationArgs,
  getOverviewArgs,
  getResumeProfileArgs,
  saveApplicationArgs,
  updateApplicationArgs,
} from "./schemas.js";

const DAY_MS = 24 * 60 * 60 * 1000;

function limitText(value, max) {
  const text = typeof value === "string" ? value.trim() : "";
  if (text.length <= max) return text;
  return `${text.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function normalizeSkills(list) {
  if (!Array.isArray(list)) return "";
  const seen = new Set();
  const clean = [];
  for (const item of list) {
    const skill = limitText(item, 40);
    if (!skill) continue;
    const key = skill.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    clean.push(skill);
  }
  return formatSkillsUnderLimit(clean, LIMITS.skills);
}

function validJobLink(value) {
  const link = typeof value === "string" ? value.trim() : "";
  if (!link || !/^https?:\/\//i.test(link)) return "";
  return link.slice(0, 500);
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function exactRegex(value) {
  return { $regex: `^${escapeRegex(value)}$`, $options: "i" };
}

function toSummary(application) {
  if (!application) return null;
  return {
    id: String(application._id || application.id),
    companyName: application.companyName,
    role: application.role,
    appliedFrom: application.appliedFrom,
    status: application.status,
    pay: application.pay
      ? { type: application.pay.type, amount: application.pay.amount }
      : null,
    duration: application.duration,
    appliedDate: application.appliedDate
      ? new Date(application.appliedDate).toISOString()
      : null,
  };
}

function toListItem(application) {
  const replies = Array.isArray(application.replies)
    ? application.replies
    : [];
  const pending = replies
    .filter((reply) => !reply.completed && reply.deadline)
    .sort(
      (a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
    );

  return {
    id: String(application._id),
    companyName: application.companyName,
    role: application.role,
    status: application.status,
    appliedFrom: application.appliedFrom,
    appliedDate: application.appliedDate
      ? new Date(application.appliedDate).toISOString()
      : null,
    pay: application.pay
      ? { type: application.pay.type, amount: application.pay.amount }
      : null,
    duration: application.duration,
    replyCount: replies.length,
    nextDeadline: pending[0]?.deadline
      ? new Date(pending[0].deadline).toISOString()
      : null,
  };
}

function toFullApplication(application) {
  if (!application) return null;
  return {
    ...toSummary(application),
    skills: application.skills || "",
    description: application.description || "",
    notes: application.notes || "",
    jobLink: application.jobLink || "",
    replies: (application.replies || []).map((reply) => ({
      id: String(reply._id),
      type: reply.type,
      receivedDate: reply.receivedDate
        ? new Date(reply.receivedDate).toISOString()
        : null,
      deadline: reply.deadline
        ? new Date(reply.deadline).toISOString()
        : null,
      completed: Boolean(reply.completed),
      notes: reply.notes || "",
    })),
  };
}

function sanitizeDraft(draft) {
  if (!draft || typeof draft !== "object") return null;
  const next = {};
  const stringFields = [
    "companyName",
    "role",
    "appliedFrom",
    "payType",
    "duration",
    "description",
    "notes",
    "jobLink",
    "status",
    "appliedDate",
  ];
  for (const field of stringFields) {
    if (typeof draft[field] === "string" && draft[field].trim()) {
      next[field] = draft[field].trim();
    }
  }
  if (typeof draft.payAmount === "number" && draft.payAmount >= 0) {
    next.payAmount = draft.payAmount;
  }
  if (Array.isArray(draft.skills)) {
    next.skills = draft.skills
      .filter((skill) => typeof skill === "string" && skill.trim())
      .slice(0, 30);
  }
  return Object.keys(next).length ? next : null;
}

function buildDraftFromArgs(args) {
  const draft = {};
  const fields = [
    "companyName",
    "role",
    "appliedFrom",
    "payType",
    "duration",
    "description",
    "notes",
    "jobLink",
    "status",
    "appliedDate",
  ];
  for (const field of fields) {
    if (args[field] !== undefined && args[field] !== null) {
      draft[field] = args[field];
    }
  }
  if (args.payAmount !== undefined && args.payAmount !== null) {
    draft.payAmount = args.payAmount;
  }
  if (Array.isArray(args.skills)) {
    draft.skills = args.skills;
  }
  return draft;
}

function isDifferentApplication(draft, args) {
  if (!draft || !args.companyName || !args.role) return false;
  if (!draft.companyName || !draft.role) return false;
  return (
    draft.companyName.trim().toLowerCase() !==
      args.companyName.trim().toLowerCase() ||
    draft.role.trim().toLowerCase() !== args.role.trim().toLowerCase()
  );
}

async function resolveApplication(userId, args, ctx) {
  if (args.applicationId) {
    return Application.findOne({
      _id: args.applicationId,
      userId,
    });
  }

  if (args.company || args.role) {
    const query = { userId };
    if (args.company) query.companyName = exactRegex(args.company);
    if (args.role) query.role = exactRegex(args.role);
    return Application.findOne(query).sort({ appliedDate: -1, _id: -1 });
  }

  if (ctx.clientContext?.applicationId) {
    return Application.findOne({
      _id: ctx.clientContext.applicationId,
      userId,
    });
  }

  if (ctx.memory.lastApplicationId) {
    return Application.findOne({
      _id: ctx.memory.lastApplicationId,
      userId,
    });
  }

  return null;
}

async function saveApplication(args, ctx) {
  const draft =
    args.fresh || isDifferentApplication(ctx.memory.draft, args)
      ? {}
      : { ...(ctx.memory.draft || {}) };

  Object.assign(draft, buildDraftFromArgs(args));

  const companyName = limitText(draft.companyName, LIMITS.companyName);
  const role = limitText(draft.role, LIMITS.role);
  const missing = [];
  if (!companyName) missing.push("companyName");
  if (!role) missing.push("role");

  if (missing.length) {
    ctx.memory.draft = sanitizeDraft({ ...draft, companyName, role });
    return {
      toolResponse: {
        ok: false,
        missing,
        draft: ctx.memory.draft,
        message: "Ask the user for the missing fields, then call save_application again.",
      },
      actions: [],
    };
  }

  const appliedDate = parseDate(draft.appliedDate);
  const payType = draft.payType || "yearly";
  const payAmount =
    typeof draft.payAmount === "number" && draft.payAmount >= 0
      ? draft.payAmount
      : 0;

  const payload = {
    companyName,
    role,
    appliedFrom: limitText(draft.appliedFrom, LIMITS.appliedFrom) || "Other",
    pay: { type: payType, amount: Math.min(payAmount, LIMITS.payMax) },
    duration:
      limitText(draft.duration, LIMITS.duration) || TRACK_DEFAULT_DURATION,
    skills: normalizeSkills(draft.skills),
    description: limitText(draft.description, LIMITS.description),
    notes: limitText(draft.notes, LIMITS.notes),
    jobLink: validJobLink(draft.jobLink),
    status: draft.status || "applied",
  };

  if (appliedDate && appliedDate.getTime() <= Date.now() + DAY_MS) {
    payload.appliedDate = appliedDate;
  }

  const defaultResume = await Resume.findOne({
    userId: ctx.userId,
    isDefault: true,
  })
    .select("_id")
    .lean();
  payload.resumeId = defaultResume?._id ? String(defaultResume._id) : null;

  const parsed = createApplicationSchema.safeParse(payload);
  if (!parsed.success) {
    ctx.memory.draft = sanitizeDraft(draft);
    return {
      toolResponse: {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid application data",
        missing: [],
      },
      actions: [],
    };
  }

  const existing = await Application.findOne({
    userId: ctx.userId,
    companyName: exactRegex(companyName),
    role: exactRegex(role),
  });

  if (existing) {
    ctx.memory.draft = null;
    ctx.memory.lastApplicationId = String(existing._id);
    const summary = toSummary(existing);
    ctx.memory.lastResults = [
      {
        id: summary.id,
        companyName: summary.companyName,
        role: summary.role,
      },
    ];
    return {
      toolResponse: {
        ok: true,
        duplicate: true,
        application: summary,
        message: "This application is already saved. Do not create another.",
      },
      actions: [
        { type: "application_exists", applicationId: summary.id, ...summary },
      ],
    };
  }

  const application = await Application.create({
    ...parsed.data,
    userId: ctx.userId,
  });

  ctx.memory.draft = null;
  ctx.memory.lastApplicationId = String(application._id);
  const summary = toSummary(application);
  ctx.memory.lastResults = [
    {
      id: summary.id,
      companyName: summary.companyName,
      role: summary.role,
    },
  ];

  return {
    toolResponse: {
      ok: true,
      created: true,
      application: summary,
      message: "Application saved to the database.",
    },
    actions: [
      { type: "application_created", applicationId: summary.id, ...summary },
    ],
  };
}

async function findApplications(args, ctx) {
  const query = { userId: ctx.userId };

  if (args.query) {
    const regex = { $regex: escapeRegex(args.query), $options: "i" };
    query.$or = [{ companyName: regex }, { role: regex }];
  }
  if (args.status) query.status = args.status;
  if (args.appliedFrom) query.appliedFrom = exactRegex(args.appliedFrom);
  if (args.replied === true) query["replies.0"] = { $exists: true };
  if (args.replied === false) query["replies.0"] = { $exists: false };

  if (args.due) {
    const now = new Date();
    const range = { completed: false, deadline: { $ne: null } };
    if (args.due === "overdue") {
      range.deadline.$lt = now;
    } else {
      range.deadline.$gte = now;
      range.deadline.$lt = new Date(
        now.getTime() + (args.due === "week" ? 8 : 14) * DAY_MS,
      );
    }
    query.replies = { $elemMatch: range };
    if (!args.status) query.status = { $ne: "rejected" };
  }

  const limit = Math.min(Math.max(args.limit || 6, 1), 10);
  const applications = await Application.find(query)
    .sort({ appliedDate: -1, _id: -1 })
    .limit(limit)
    .lean();

  const items = applications.map(toListItem);
  ctx.memory.lastResults = items.map((item) => ({
    id: item.id,
    companyName: item.companyName,
    role: item.role,
  }));

  return {
    toolResponse: {
      ok: true,
      count: items.length,
      applications: items,
      message:
        items.length === 0
          ? "No applications matched that search."
          : undefined,
    },
    actions: [],
  };
}

async function getApplication(args, ctx) {
  if (!args.applicationId && !args.company && !args.role) {
    return {
      toolResponse: {
        ok: false,
        error: "Provide an application id, company or role.",
      },
      actions: [],
    };
  }

  if (args.applicationId) {
    const application = await Application.findOne({
      _id: args.applicationId,
      userId: ctx.userId,
    });
    if (!application) {
      return {
        toolResponse: { ok: false, found: false },
        actions: [],
      };
    }
    ctx.memory.lastApplicationId = String(application._id);
    return {
      toolResponse: {
        ok: true,
        found: true,
        application: toFullApplication(application),
      },
      actions: [],
    };
  }

  const query = { userId: ctx.userId };
  if (args.company) query.companyName = exactRegex(args.company);
  if (args.role) query.role = exactRegex(args.role);

  const matches = await Application.find(query)
    .sort({ appliedDate: -1, _id: -1 })
    .limit(4)
    .lean();

  if (matches.length === 0) {
    return { toolResponse: { ok: false, found: false }, actions: [] };
  }

  if (matches.length > 1) {
    const items = matches.map(toListItem);
    ctx.memory.lastResults = items.map((item) => ({
      id: item.id,
      companyName: item.companyName,
      role: item.role,
    }));
    return {
      toolResponse: {
        ok: false,
        ambiguous: true,
        matches: items,
        message: "Ask the user which application they mean.",
      },
      actions: [],
    };
  }

  ctx.memory.lastApplicationId = String(matches[0]._id);
  return {
    toolResponse: {
      ok: true,
      found: true,
      application: toFullApplication(matches[0]),
    },
    actions: [],
  };
}

async function getOverview(_args, ctx) {
  const stats = await buildStats(ctx.userId);
  return {
    toolResponse: {
      ok: true,
      total: stats.total,
      replied: stats.replied,
      noReply: stats.noReply,
      replyRate: stats.replyRate,
      byStatus: stats.byStatus,
      repliesByType: stats.repliesByType,
      deadlines: {
        pending: stats.deadlines.pending,
        overdue: stats.deadlines.overdue,
        dueSoon: stats.deadlines.dueSoon,
        next14: stats.deadlines.next14.slice(0, 8),
      },
      byPlatform: stats.byPlatform.slice(0, 8),
      attention: stats.attention.slice(0, 8),
      attentionTotal: stats.attentionTotal,
    },
    actions: [],
  };
}

async function getResumeProfile(args, ctx) {
  const query = { userId: ctx.userId };
  if (args.resumeId) query._id = args.resumeId;

  const resumes = await Resume.find(query)
    .select(
      "label isDefault parseStatus skills roleTitles experienceYears locationPreference createdAt",
    )
    .sort({ isDefault: -1, createdAt: -1 })
    .lean();

  return {
    toolResponse: {
      ok: true,
      count: resumes.length,
      resumes: resumes.map((resume) => ({
        id: String(resume._id),
        label: resume.label,
        isDefault: Boolean(resume.isDefault),
        parseStatus: resume.parseStatus,
        skills: resume.skills || [],
        roleTitles: resume.roleTitles || [],
        experienceYears: resume.experienceYears,
        locationPreference: resume.locationPreference || "",
      })),
    },
    actions: [],
  };
}

async function updateApplication(args, ctx) {
  const application = await resolveApplication(ctx.userId, args, ctx);
  if (!application) {
    return {
      toolResponse: { ok: false, found: false },
      actions: [],
    };
  }

  const fields = {};
  if (args.companyName) fields.companyName = limitText(args.companyName, LIMITS.companyName);
  if (args.newRole) fields.role = limitText(args.newRole, LIMITS.role);
  if (args.appliedFrom) fields.appliedFrom = limitText(args.appliedFrom, LIMITS.appliedFrom);
  if (args.duration) fields.duration = limitText(args.duration, LIMITS.duration);
  if (args.description !== undefined) {
    fields.description = limitText(args.description, LIMITS.description);
  }
  if (args.notes !== undefined) fields.notes = limitText(args.notes, LIMITS.notes);
  if (args.jobLink !== undefined) fields.jobLink = validJobLink(args.jobLink);
  if (args.status) fields.status = args.status;
  if (Array.isArray(args.skills)) fields.skills = normalizeSkills(args.skills);
  if (args.appliedDate) {
    const date = parseDate(args.appliedDate);
    if (date && date.getTime() <= Date.now() + DAY_MS) {
      fields.appliedDate = date;
    }
  }

  if (args.payType || args.payAmount !== undefined) {
    application.set("pay", {
      type: args.payType || application.pay?.type || "yearly",
      amount:
        typeof args.payAmount === "number"
          ? Math.min(args.payAmount, LIMITS.payMax)
          : application.pay?.amount || 0,
    });
  }

  if (Object.keys(fields).length === 0 && !args.payType && args.payAmount === undefined) {
    return {
      toolResponse: { ok: false, error: "No fields to update." },
      actions: [],
    };
  }

  if (Object.keys(fields).length > 0) {
    const parsed = updateApplicationSchema.safeParse(fields);
    if (!parsed.success) {
      return {
        toolResponse: {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid update.",
        },
        actions: [],
      };
    }
    application.set(parsed.data);
  }

  await application.save();
  ctx.memory.lastApplicationId = String(application._id);
  const summary = toSummary(application);

  return {
    toolResponse: {
      ok: true,
      updated: true,
      application: toFullApplication(application),
    },
    actions: [
      { type: "application_updated", applicationId: summary.id, ...summary },
    ],
  };
}

async function addReply(args, ctx) {
  const application = await resolveApplication(ctx.userId, args, ctx);
  if (!application) {
    return { toolResponse: { ok: false, found: false }, actions: [] };
  }

  if (application.replies.length >= LIMITS.maxReplies) {
    return {
      toolResponse: {
        ok: false,
        error: `Maximum ${LIMITS.maxReplies} replies per application.`,
      },
      actions: [],
    };
  }

  const receivedDate = parseDate(args.receivedDate) || new Date();
  const deadline = parseDate(args.deadline);
  const parsed = createReplySchema.safeParse({
    type: args.type,
    receivedDate,
    ...(deadline ? { deadline } : {}),
    completed: false,
    notes: limitText(args.notes, LIMITS.replyNotes),
  });

  if (!parsed.success) {
    return {
      toolResponse: {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid reply.",
      },
      actions: [],
    };
  }

  application.replies.push(parsed.data);
  application.status = deriveStatus(application.replies);
  await application.save();
  ctx.memory.lastApplicationId = String(application._id);
  const summary = toSummary(application);

  return {
    toolResponse: {
      ok: true,
      added: true,
      application: toFullApplication(application),
    },
    actions: [
      { type: "reply_added", applicationId: summary.id, ...summary },
    ],
  };
}

async function completeReply(args, ctx) {
  const application = await resolveApplication(ctx.userId, args, ctx);
  if (!application) {
    return { toolResponse: { ok: false, found: false }, actions: [] };
  }

  let reply = null;
  if (args.replyId) {
    reply = application.replies.id(args.replyId);
  } else {
    const pending = application.replies
      .filter((item) => !item.completed && item.deadline)
      .sort(
        (a, b) =>
          new Date(a.deadline).getTime() - new Date(b.deadline).getTime(),
      );
    reply = pending[0] || application.replies.find((item) => !item.completed);
  }

  if (!reply) {
    return {
      toolResponse: { ok: false, error: "No pending reply found." },
      actions: [],
    };
  }

  reply.completed = true;
  application.status = deriveStatus(application.replies);
  await application.save();
  ctx.memory.lastApplicationId = String(application._id);
  const summary = toSummary(application);

  return {
    toolResponse: {
      ok: true,
      completed: true,
      application: toFullApplication(application),
    },
    actions: [
      { type: "reply_completed", applicationId: summary.id, ...summary },
    ],
  };
}

const toolSchemas = {
  save_application: saveApplicationArgs,
  find_applications: findApplicationsArgs,
  get_application: getApplicationArgs,
  get_overview: getOverviewArgs,
  get_resume_profile: getResumeProfileArgs,
  update_application: updateApplicationArgs,
  add_reply: addReplyArgs,
  complete_reply: completeReplyArgs,
};

const toolHandlers = {
  save_application: saveApplication,
  find_applications: findApplications,
  get_application: getApplication,
  get_overview: getOverview,
  get_resume_profile: getResumeProfile,
  update_application: updateApplication,
  add_reply: addReply,
  complete_reply: completeReply,
};

export async function executeTool(name, args, ctx) {
  const schema = toolSchemas[name];
  const handler = toolHandlers[name];

  if (!schema || !handler) {
    return {
      toolResponse: { ok: false, error: `Unknown tool: ${name}` },
      actions: [],
    };
  }

  const parsed = schema.safeParse(args || {});
  if (!parsed.success) {
    return {
      toolResponse: {
        ok: false,
        error: parsed.error.issues[0]?.message || "Invalid tool arguments",
      },
      actions: [],
    };
  }

  try {
    return await handler(parsed.data, ctx);
  } catch (error) {
    console.error(`Assistant tool ${name} failed:`, error.message);
    return {
      toolResponse: {
        ok: false,
        error: "The database operation failed. Try again.",
      },
      actions: [],
    };
  }
}

export { toolSchemas, toolHandlers };
export default executeTool;
