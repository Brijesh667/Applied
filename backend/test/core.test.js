import test from "node:test";
import assert from "node:assert/strict";

import { deriveStatus } from "../src/utils/deriveStatus.js";
import {
  normalizeApplyUrlKey,
  normalizeTextKey,
} from "../src/services/jobs/dedupe.js";
import { scoreJobLocally } from "../src/services/jobs/localScore.js";
import { cleanJobText, stripHtml } from "../src/services/jobs/normalize.js";

test("deriveStatus: no replies is applied", () => {
  assert.equal(deriveStatus([]), "applied");
  assert.equal(deriveStatus(undefined), "applied");
});

test("deriveStatus: open replies are in-process", () => {
  assert.equal(
    deriveStatus([{ type: "interview", receivedDate: "2026-01-01" }]),
    "in-process"
  );
});

test("deriveStatus: latest decision wins", () => {
  assert.equal(
    deriveStatus([
      { type: "offer", receivedDate: "2026-01-01" },
      { type: "rejection", receivedDate: "2026-02-01" },
    ]),
    "rejected"
  );
  assert.equal(
    deriveStatus([
      { type: "rejection", receivedDate: "2026-01-01" },
      { type: "offer", receivedDate: "2026-02-01" },
    ]),
    "offer"
  );
});

test("dedupe: apply URLs lose query, hash, trailing slash and host case", () => {
  assert.equal(
    normalizeApplyUrlKey("HTTPS://Jobs.Example.COM/role/123/?utm_source=x#top"),
    "https://jobs.example.com/role/123"
  );
});

test("dedupe: company/title/location keys are normalised", () => {
  assert.equal(
    normalizeTextKey("Razorpay, Inc.", "Software  Engineer", "Bengaluru"),
    "razorpay inc|software engineer|bengaluru"
  );
});

test("local score: matching skills raise the score and produce a reason", () => {
  const job = {
    title: "Frontend Engineering Intern",
    snippet: "React, TypeScript and CSS for a design system.",
    location: "Bengaluru",
    remote: false,
  };
  const profile = {
    skills: ["React", "TypeScript", "CSS"],
    roleTitles: ["Frontend Engineer"],
    experienceYears: 0,
    locationPreference: "Bengaluru",
  };

  const result = scoreJobLocally(job, profile);
  assert.ok(result.score >= 50, `expected a strong score, got ${result.score}`);
  assert.ok(result.score <= 100);
  assert.match(result.reason, /React|role|level/i);
});

test("local score: a senior listing does not score like an entry role", () => {
  const profile = {
    skills: ["React"],
    roleTitles: ["Frontend Engineer"],
    experienceYears: 0,
    locationPreference: "Remote",
  };
  const intern = scoreJobLocally(
    {
      title: "Frontend Intern",
      snippet: "React internship for students.",
      remote: true,
    },
    profile
  );
  const senior = scoreJobLocally(
    {
      title: "Senior Frontend Engineer",
      snippet: "8+ years of experience with React.",
      remote: true,
    },
    profile
  );

  assert.ok(intern.score > senior.score);
});

test("normalize: HTML is stripped and whitespace collapsed", () => {
  assert.equal(stripHtml("<p>Hello&nbsp; <b>world</b></p>"), "Hello world");
  assert.equal(cleanJobText("Hello\u00A0world"), "Hello world");
});
