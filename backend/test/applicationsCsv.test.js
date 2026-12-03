import test from "node:test";
import assert from "node:assert/strict";

import { buildApplicationsCsv } from "../src/utils/applicationsCsv.js";

const baseApplication = {
  _id: "6b105af3e8f3f5450682b45b",
  companyName: "Acme Labs",
  role: "Frontend Engineer",
  status: "applied",
  appliedDate: "2026-12-03T10:00:00.000Z",
  appliedFrom: "LinkedIn",
  pay: { type: "yearly", amount: 1200000 },
  duration: "Full time",
  skills: "React, TypeScript",
  jobLink: "https://example.com/jobs/1",
  notes: "Follow up next week",
  description: "Build the dashboard",
  replies: [],
  createdAt: "2026-12-03T10:00:00.000Z",
  updatedAt: "2026-12-03T10:00:00.000Z",
};

test("applications csv: includes headers and one row per application", () => {
  const csv = buildApplicationsCsv([baseApplication]);

  assert.ok(csv.startsWith("\uFEFFCompany,Role,Status,Applied Date"));
  assert.match(csv, /Acme Labs,Frontend Engineer,applied,2026-12-03/);
  assert.match(csv, /yearly,1200000,Full time/);
});

test("applications csv: escapes commas, quotes and newlines", () => {
  const csv = buildApplicationsCsv([
    {
      ...baseApplication,
      companyName: 'Acme, "Labs"',
      notes: "line one\nline two",
    },
  ]);

  assert.match(csv, /"Acme, ""Labs"""/);
  assert.match(csv, /"line one\nline two"/);
});

test("applications csv: summarizes replies and the next open deadline", () => {
  const csv = buildApplicationsCsv([
    {
      ...baseApplication,
      replies: [
        {
          type: "interview",
          receivedDate: "2026-12-10T00:00:00.000Z",
          deadline: "2026-12-15T00:00:00.000Z",
          completed: false,
        },
        {
          type: "assessment",
          receivedDate: "2026-12-05T00:00:00.000Z",
          deadline: "2026-12-08T00:00:00.000Z",
          completed: true,
        },
      ],
    },
  ]);

  assert.match(
    csv,
    /,2,1,2026-12-15,"interview \(2026-12-10, pending\)"/,
  );
});

test("applications csv: prevents spreadsheet formula injection", () => {
  const csv = buildApplicationsCsv([
    {
      ...baseApplication,
      notes: '=HYPERLINK("https://example.com")',
    },
  ]);

  assert.ok(csv.includes("'=HYPERLINK"));
});

test("applications csv: returns only the header row for an empty account", () => {
  const csv = buildApplicationsCsv([]);
  const lines = csv.split("\r\n").filter(Boolean);

  assert.equal(lines.length, 1);
  assert.ok(lines[0].startsWith("\uFEFFCompany,Role,Status"));
});
