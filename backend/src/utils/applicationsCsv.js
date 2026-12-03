/**
 * CSV export for the user's applications.
 *
 * The file is intentionally a plain CSV with a UTF-8 BOM so it opens cleanly
 * in Google Sheets and Excel. It contains one row per application and a small
 * reply summary, not the full reply timeline.
 */

const BOM = "\uFEFF";

const HEADERS = [
  "Company",
  "Role",
  "Status",
  "Applied Date",
  "Source",
  "Pay Type",
  "Pay Amount (INR)",
  "Duration",
  "Skills",
  "Job Link",
  "Notes",
  "Description",
  "Replies",
  "Open Replies",
  "Next Deadline",
  "Latest Reply",
  "Application ID",
  "Created At",
  "Updated At",
];

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function formatDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 16).replace("T", " ");
}

function escapeCell(value) {
  if (value === null || value === undefined) return "";

  let text = String(value);

  // Prevent spreadsheet formula injection when a note or description starts
  // with a character Google Sheets/Excel treats as a formula.
  if (/^[=+\-@]/.test(text)) {
    text = "'" + text;
  }

  if (/[",\r\n]/.test(text) || /^\s|\s$/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

function latestReply(replies) {
  if (!Array.isArray(replies) || replies.length === 0) return "";

  const latest = [...replies].sort(
    (a, b) => new Date(b.receivedDate || 0) - new Date(a.receivedDate || 0),
  )[0];

  const type = latest.type || "reply";
  const received = formatDate(latest.receivedDate);
  const state = latest.completed ? "done" : "pending";
  return `${type} (${received || "no date"}, ${state})`;
}

function nextDeadline(replies) {
  if (!Array.isArray(replies)) return "";

  const open = replies
    .filter((reply) => !reply.completed && reply.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  return formatDate(open[0]?.deadline);
}

function applicationToRow(application) {
  const replies = Array.isArray(application.replies) ? application.replies : [];
  const openReplies = replies.filter((reply) => !reply.completed).length;

  return [
    application.companyName,
    application.role,
    application.status,
    formatDate(application.appliedDate),
    application.appliedFrom,
    application.pay?.type,
    application.pay?.amount,
    application.duration,
    application.skills,
    application.jobLink,
    application.notes,
    application.description,
    replies.length,
    openReplies,
    nextDeadline(replies),
    latestReply(replies),
    application._id ? String(application._id) : "",
    formatDateTime(application.createdAt),
    formatDateTime(application.updatedAt),
  ];
}

/**
 * Builds the full CSV document. Always returns a header row, even when the
 * user has no applications, so callers can decide whether to send it.
 *
 * @param {Array<object>} applications
 * @returns {string}
 */
export function buildApplicationsCsv(applications = []) {
  const rows = [
    HEADERS,
    ...applications.map((application) => applicationToRow(application)),
  ];

  return (
    BOM +
    rows.map((row) => row.map((cell) => escapeCell(cell)).join(",")).join("\r\n") +
    "\r\n"
  );
}

export { escapeCell, formatDate, formatDateTime };
export default buildApplicationsCsv;
