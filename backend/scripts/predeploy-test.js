/**
 * Pre-deploy end-to-end check.
 *
 * Run the API (npm run dev) and then:
 *   npm run predeploy
 *
 * It uses a dedicated QA account, cleans its applications and resumes before
 * and after the run, and exercises auth, applications, replies, stats,
 * resumes + AI parsing, job search/tracking, validation and CORS.
 *
 * Optional env:
 *   API_URL       default http://localhost:5000
 *   TEST_EMAIL    default qa.predeploy@applied.local
 *   TEST_PASSWORD required (set a throwaway QA password)
 *   LIVE_API_URL  optional second health check (e.g. the Render host)
 */
import "dotenv/config";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE = (process.env.API_URL || "http://localhost:5000").replace(/\/+$/, "");
const EMAIL = process.env.TEST_EMAIL || "qa.predeploy@applied.local";
const PASSWORD = process.env.TEST_PASSWORD || "";
const DAY = 24 * 60 * 60 * 1000;

const results = [];
const cookieJar = new Map();
const createdApplications = [];
let createdResume = "";
let failures = 0;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function check(name, ok, detail = "") {
  results.push({ name, ok, detail });
  if (!ok) failures += 1;
  const mark = ok ? "PASS" : "FAIL";
  console.log(`${mark}  ${name}${detail ? ` — ${detail}` : ""}`);
  return ok;
}

function warn(name, detail) {
  results.push({ name, ok: true, warning: true, detail });
  console.log(`WARN  ${name}${detail ? ` — ${detail}` : ""}`);
}

async function request(pathname, options = {}) {
  const { method = "GET", body, headers = {}, timeout = 90000, useCookie = true } = options;
  const finalHeaders = { Accept: "application/json", ...headers };
  let payload = body;

  if (body !== undefined && !(body instanceof FormData)) {
    if (!finalHeaders["Content-Type"]) {
      finalHeaders["Content-Type"] = "application/json";
    }
    payload = JSON.stringify(body);
  }
  if (useCookie) {
    const header = cookieHeader();
    if (header) finalHeaders.Cookie = header;
  }

  const res = await fetch(BASE + pathname, {
    method,
    headers: finalHeaders,
    body: payload,
    signal: AbortSignal.timeout(timeout),
  });
  storeCookies(res);

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: res.status, ok: res.ok, headers: res.headers, json, text };
}

function storeCookies(res) {
  const all = res.headers.getSetCookie
    ? res.headers.getSetCookie()
    : [res.headers.get("set-cookie")].filter(Boolean);

  for (const raw of all) {
    const parts = raw.split(";");
    const pair = parts.shift() || "";
    const equals = pair.indexOf("=");
    if (equals < 0) continue;

    const name = pair.slice(0, equals).trim();
    const value = pair.slice(equals + 1).trim();
    if (!name) continue;

    const expired = parts.some((attr) => {
      const [key, attrValue] = attr.trim().split("=");
      const name = key.toLowerCase();
      if (name === "max-age") return Number(attrValue) <= 0;
      if (name === "expires") {
        const when = new Date(attrValue);
        return !Number.isNaN(when.getTime()) && when.getTime() <= Date.now();
      }
      return false;
    });

    if (!value || expired) {
      cookieJar.delete(name);
    } else {
      cookieJar.set(name, value);
    }
  }
}

function cookieHeader() {
  return [...cookieJar.entries()]
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}

async function login() {
  const res = await request("/api/auth/login", {
    method: "POST",
    body: { email: EMAIL, password: PASSWORD },
    useCookie: false,
  });
  if (res.status === 200 && res.json?.user) {
    return { ok: true, status: res.status };
  }
  return { ok: false, status: res.status, body: res.json };
}

async function register() {
  const res = await request("/api/auth/register", {
    method: "POST",
    body: { name: "Predeploy QA", email: EMAIL, password: PASSWORD },
    useCookie: false,
  });
  if ((res.status === 201 || res.status === 200) && res.json?.user) {
    return { ok: true, status: res.status };
  }
  return { ok: false, status: res.status, body: res.json };
}

async function cleanup() {
  if (cookieJar.size === 0) return;
  const apps = await request("/api/applications?limit=30").catch(() => null);
  for (const app of apps?.json?.applications || []) {
    await request(`/api/applications/${app._id}`, { method: "DELETE" }).catch(() => {});
  }
  const resumes = await request("/api/resumes").catch(() => null);
  for (const resume of resumes?.json?.resumes || []) {
    await request(`/api/resumes/${resume._id}`, { method: "DELETE" }).catch(() => {});
  }
}

async function pollResume(id, label) {
  let last = null;
  for (let i = 0; i < 40; i += 1) {
    const res = await request(`/api/resumes/${id}`);
    if (res.status !== 200) {
      return { ok: false, status: res.status, detail: res.text.slice(0, 160) };
    }
    last = res.json?.resume;
    if (last?.parseStatus === "done" || last?.parseStatus === "failed") {
      return {
        ok: last.parseStatus === "done",
        status: res.status,
        resume: last,
        detail: last.parseStatus === "failed" ? `parseError=${last.parseError}` : `${label} ready`,
      };
    }
    await sleep(1500);
  }
  return {
    ok: false,
    status: 0,
    resume: last,
    detail: `timed out in ${last?.parseStatus || "unknown"}`,
  };
}

(async () => {
  console.log(`\nPre-deploy API check against ${BASE}\n`);

  if (!PASSWORD) {
    console.error("TEST_PASSWORD is required. Set it in backend/.env or in the shell before running.");
    process.exit(1);
  }

  // 1. Health + CORS
  const health = await request("/api/health", { useCookie: false });
  check("Health endpoint returns 200 + ok", health.status === 200 && health.json?.status === "ok", `HTTP ${health.status}`);

  const cors = await request("/api/health", {
    useCookie: false,
    headers: { Origin: "http://localhost:5173" },
  });
  check(
    "CORS allows the client origin",
    cors.headers.get("access-control-allow-origin") === "http://localhost:5173",
    cors.headers.get("access-control-allow-origin") || "no header"
  );

  const customDomain = "https://applied.brijeshkumar.xyz";
  const customCors = await request("/api/health", {
    useCookie: false,
    headers: { Origin: customDomain },
  });
  check(
    "CORS allows the custom domain",
    customCors.headers.get("access-control-allow-origin") === customDomain,
    customCors.headers.get("access-control-allow-origin") || "no header"
  );

  const unauth = await request("/api/applications", { useCookie: false });
  check("Protected route rejects an unauthenticated request", unauth.status === 401, `HTTP ${unauth.status}`);

  const unknown = await request("/api/does-not-exist", { useCookie: false });
  check("Unknown route returns 404", unknown.status === 404, `HTTP ${unknown.status}`);

  // Deployment configuration
  const jwtAccessSecret = process.env.JWT_ACCESS_SECRET || "";
  const jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || "";
  check("JWT_ACCESS_SECRET is at least 32 characters", jwtAccessSecret.length >= 32, `length=${jwtAccessSecret.length}`);
  check("JWT_REFRESH_SECRET is at least 32 characters", jwtRefreshSecret.length >= 32, `length=${jwtRefreshSecret.length}`);
  check("JWT secrets are different", Boolean(jwtAccessSecret) && jwtAccessSecret !== jwtRefreshSecret);
  check("REDIS_URL is configured", Boolean((process.env.REDIS_URL || "").trim()));
  check("CLIENT_URL is configured", Boolean((process.env.CLIENT_URL || "").trim()));

  const provider = (process.env.AI_PROVIDER || "anthropic").toLowerCase();
  const aiKey = provider === "google" ? process.env.GOOGLE_API_KEY : process.env.ANTHROPIC_API_KEY;
  check(
    `AI provider key is configured (${provider})`,
    Boolean(aiKey && aiKey.trim()) && !/dummy|your_|here/i.test(aiKey || ""),
    aiKey ? "present" : "missing"
  );

  try {
    const vercel = JSON.parse(
      await readFile(path.resolve(__dirname, "../../frontend/vercel.json"), "utf8")
    );
    const apiRewrite = (vercel.rewrites || []).find((item) => item.source === "/api/:path*");
    check(
      "Vercel API rewrite points at a real backend",
      Boolean(apiRewrite?.destination?.startsWith("https://")) &&
        !/YOUR-BACKEND|placeholder/i.test(apiRewrite.destination),
      apiRewrite?.destination || "missing"
    );
  } catch (err) {
    check("Vercel API rewrite is readable", false, err?.message || "read error");
  }
  check(
    "Frontend production build exists",
    existsSync(path.resolve(__dirname, "../../frontend/dist/index.html")),
    "run npm run build in frontend if missing"
  );

  // 2. Auth
  const badLogin = await request("/api/auth/login", {
    method: "POST",
    body: { email: EMAIL, password: "not-the-password" },
    useCookie: false,
  });
  check("Wrong password is rejected", badLogin.status === 401 || badLogin.status === 400, `HTTP ${badLogin.status}`);

  let auth = await login();
  if (!auth.ok) {
    auth = await register();
    check("QA account created", auth.ok, `HTTP ${auth.status}`);
  } else {
    check("QA account login works", true, "existing account");
  }
  if (!auth.ok) {
    console.error("Cannot authenticate; stopping.");
    process.exit(1);
  }

  check(
    "Login sets access and refresh cookies",
    cookieJar.has("access_token") && cookieJar.has("refresh_token"),
    [...cookieJar.keys()].join(", ") || "no cookies"
  );

  const me = await request("/api/auth/me");
  check("Access token resolves the current user", me.status === 200 && me.json?.user?.email === EMAIL, `HTTP ${me.status}`);

  const firstRefreshToken = cookieJar.get("refresh_token") || "";
  const refreshed = await request("/api/auth/refresh", { method: "POST" });
  check("Refresh issues a new access token", refreshed.status === 200, `HTTP ${refreshed.status}`);
  check(
    "Refresh rotates the refresh token",
    Boolean(firstRefreshToken) && cookieJar.get("refresh_token") !== firstRefreshToken
  );

  // Simulate an expired access cookie: the refresh cookie should recover it.
  cookieJar.delete("access_token");
  const withoutAccess = await request("/api/auth/me");
  check("Missing access token is rejected", withoutAccess.status === 401, `HTTP ${withoutAccess.status}`);

  const recovered = await request("/api/auth/refresh", { method: "POST" });
  check("Refresh restores the session", recovered.status === 200, `HTTP ${recovered.status}`);
  const meAgain = await request("/api/auth/me");
  check("Refreshed access token works", meAgain.status === 200, `HTTP ${meAgain.status}`);

  await cleanup();

  // 3. Applications CRUD
  const invalidCreate = await request("/api/applications", {
    method: "POST",
    body: { companyName: "", role: "", appliedFrom: "", pay: null, duration: "" },
  });
  check("Application validation rejects an empty payload", invalidCreate.status === 400, `HTTP ${invalidCreate.status}`);

  const appBody = {
    companyName: "Predeploy QA Co",
    role: "Frontend Intern",
    appliedFrom: "LinkedIn",
    pay: { type: "monthly", amount: 50000 },
    duration: "6 months",
    skills: "React, JavaScript, CSS",
    description: "Pre-deploy verification application.",
    notes: "Created by the pre-deploy script.",
    jobLink: "https://example.com/jobs/qa",
  };

  const created = await request("/api/applications", { method: "POST", body: appBody });
  const app = created.json?.application;
  const appId = app?._id;
  if (appId) createdApplications.push(appId);
  check("Create application", created.status === 201 && Boolean(appId), `HTTP ${created.status}`);
  if (!appId) {
    console.error("Cannot continue application tests without an id.");
    process.exit(1);
  }

  const invalidId = await request("/api/applications/not-an-object-id");
  check("Invalid ObjectId is rejected", invalidId.status === 400, `HTTP ${invalidId.status}`);

  const detail = await request(`/api/applications/${appId}`);
  check(
    "Read application detail",
    detail.status === 200 && detail.json?.application?.companyName === appBody.companyName,
    `HTTP ${detail.status}`
  );

  const updated = await request(`/api/applications/${appId}`, {
    method: "PUT",
    body: { ...appBody, role: "Frontend Engineer Intern" },
  });
  check(
    "Update application",
    updated.status === 200 && updated.json?.application?.role === "Frontend Engineer Intern",
    `HTTP ${updated.status}`
  );

  const search = await request("/api/applications?search=Predeploy&limit=10");
  check(
    "Application search finds the record",
    search.status === 200 && (search.json?.applications || []).some((item) => item._id === appId),
    `HTTP ${search.status}`
  );

  const exported = await request("/api/applications/export");
  check(
    "Applications export returns CSV",
    exported.status === 200 &&
      (exported.headers.get("content-type") || "").includes("text/csv") &&
      exported.text.includes(appBody.companyName),
    `HTTP ${exported.status}`
  );

  // 4. Replies + derived status + stats
  const replyOne = await request(`/api/applications/${appId}/replies`, {
    method: "POST",
    body: {
      type: "assessment",
      receivedDate: new Date(Date.now() - DAY).toISOString(),
      deadline: new Date(Date.now() + 2 * DAY).toISOString(),
      notes: "Pre-deploy assessment.",
    },
  });
  const replyId = replyOne.json?.application?.replies?.at(-1)?._id;
  check("Add assessment reply", replyOne.status === 201 && Boolean(replyId), `HTTP ${replyOne.status}`);

  const afterReply = await request(`/api/applications/${appId}`);
  check(
    "Reply derives application status",
    afterReply.status === 200 && afterReply.json?.application?.status === "in-process",
    afterReply.json?.application?.status || `HTTP ${afterReply.status}`
  );

  const patched = await request(`/api/applications/${appId}/replies/${replyId}`, {
    method: "PATCH",
    body: { completed: true },
  });
  const patchedReply = patched.json?.application?.replies?.find((item) => item._id === replyId);
  check("Mark reply complete", patched.status === 200 && patchedReply?.completed === true, `HTTP ${patched.status}`);

  const replyTwo = await request(`/api/applications/${appId}/replies`, {
    method: "POST",
    body: {
      type: "interview",
      receivedDate: new Date().toISOString(),
      deadline: new Date(Date.now() + 5 * DAY).toISOString(),
      notes: "Pre-deploy interview.",
    },
  });
  const replyTwoId = replyTwo.json?.application?.replies?.at(-1)?._id;
  check("Add interview reply", replyTwo.status === 201 && Boolean(replyTwoId), `HTTP ${replyTwo.status}`);

  const deleteReply = await request(`/api/applications/${appId}/replies/${replyTwoId}`, {
    method: "DELETE",
  });
  check("Delete reply", deleteReply.status === 200, `HTTP ${deleteReply.status}`);

  const stats = await request("/api/stats");
  check(
    "Stats return KPIs and deadline buckets",
    stats.status === 200 &&
      typeof stats.json?.total === "number" &&
      Array.isArray(stats.json?.deadlines?.next14),
    `HTTP ${stats.status}`
  );

  const appList = await request("/api/applications?limit=10&status=in-process");
  check(
    "Status filter returns the application",
    appList.status === 200 && (appList.json?.applications || []).some((item) => item._id === appId),
    `HTTP ${appList.status}`
  );

  // 5. Resumes + AI parsing
  const emptyResumes = await request("/api/resumes");
  check("List resumes", emptyResumes.status === 200 && Array.isArray(emptyResumes.json?.resumes), `HTTP ${emptyResumes.status}`);

  const pdfPath = path.resolve(__dirname, "../node_modules/pdf-parse/test/data/01-valid.pdf");
  const pdf = await readFile(pdfPath);
  const form = new FormData();
  form.append("label", "Predeploy Resume");
  form.append("file", new Blob([pdf], { type: "application/pdf" }), "predeploy-resume.pdf");

  const uploaded = await request("/api/resumes", { method: "POST", body: form, timeout: 120000 });
  const resume = uploaded.json?.resume;
  const resumeId = resume?._id;
  if (resumeId) createdResume = resumeId;
  check("Upload PDF resume", uploaded.status === 201 && Boolean(resumeId), `HTTP ${uploaded.status}`);
  if (!resumeId) {
    console.error("Cannot continue resume tests without an id.");
    process.exit(1);
  }

  const parsed = await pollResume(resumeId, "parse");
  if (parsed.ok) {
    check("Resume text extraction + AI parse", true, `status=${parsed.resume?.parseStatus}`);
    check(
      "Parsed resume has skills or roles",
      (parsed.resume?.skills || []).length > 0 || (parsed.resume?.roleTitles || []).length > 0,
      `skills=${parsed.resume?.skills?.length || 0}, roles=${parsed.resume?.roleTitles?.length || 0}`
    );
  } else {
    check("Resume text extraction + AI parse", false, parsed.detail || "parse failed");
  }

  const patchedResume = await request(`/api/resumes/${resumeId}`, {
    method: "PATCH",
    body: { skills: ["React", "Node.js"], roleTitles: ["Frontend Engineer"] },
  });
  check(
    "Edit parsed resume skills and roles",
    patchedResume.status === 200 &&
      (patchedResume.json?.resume?.skills || []).includes("React") &&
      (patchedResume.json?.resume?.roleTitles || []).includes("Frontend Engineer"),
    `HTTP ${patchedResume.status}`
  );

  const download = await request(`/api/resumes/${resumeId}/download`);
  check(
    "Signed resume download URL",
    download.status === 200 && typeof download.json?.url === "string" && download.json.url.startsWith("https://"),
    `HTTP ${download.status}`
  );

  const reparse = await request(`/api/resumes/${resumeId}/reparse`, { method: "POST", timeout: 120000 });
  check("Reparse endpoint accepts the request", reparse.status === 202, `HTTP ${reparse.status}`);
  if (reparse.status === 202) {
    const reparsed = await pollResume(resumeId, "reparse");
    check("Reparse completes", reparsed.ok, reparsed.detail || "parse failed");
  }

  // 6. Job search + tracking
  const jobSearch = await request("/api/jobs/search", {
    method: "POST",
    body: {
      resumeId,
      filters: { jobType: "internship", remote: "include", postedWithinDays: 30 },
    },
    timeout: 120000,
  });
  const searchDoc = jobSearch.json?.search;
  const firstJob = jobSearch.json?.jobs?.[0];
  if (jobSearch.status === 429) {
    warn("Job search", "rate limit / daily quota reached (HTTP 429)");
  } else {
    check(
      "Job search runs",
      jobSearch.status === 200 && Boolean(searchDoc?.id),
      `HTTP ${jobSearch.status}, jobs=${jobSearch.json?.jobs?.length ?? 0}`
    );
  }

  if (searchDoc?.id) {
    const latest = await request(`/api/jobs/searches/latest?resumeId=${resumeId}`);
    check("Latest job search loads", latest.status === 200 && Boolean(latest.json?.search), `HTTP ${latest.status}`);

    const resultsPage = await request(`/api/jobs/searches/${searchDoc.id}/jobs?page=1&limit=10`);
    check("Cached job results load", resultsPage.status === 200 && Array.isArray(resultsPage.json?.jobs), `HTTP ${resultsPage.status}`);

    if (firstJob?.id) {
      const tracked = await request("/api/jobs/track", {
        method: "POST",
        body: { resumeId, jobId: firstJob.id },
      });
      const trackedAppId = tracked.json?.application?._id;
      if (trackedAppId) createdApplications.push(trackedAppId);
      check("Track a job as an application", tracked.status === 201 || tracked.status === 200, `HTTP ${tracked.status}`);
    } else {
      warn("Track a job", "no live job result available to track");
    }
  } else {
    warn("Latest job search / cached results / tracking", "skipped because search did not return a search id");
  }

  // 7. Delete flows
  for (const id of [...createdApplications]) {
    const res = await request(`/api/applications/${id}`, { method: "DELETE" });
    check(`Delete application ${id.slice(-6)}`, res.status === 200, `HTTP ${res.status}`);
  }
  createdApplications.length = 0;

  const deletedResume = await request(`/api/resumes/${resumeId}`, { method: "DELETE" });
  check("Delete resume", deletedResume.status === 200, `HTTP ${deletedResume.status}`);
  createdResume = "";

  const goneResume = await request(`/api/resumes/${resumeId}`);
  check("Deleted resume is gone", goneResume.status === 404, `HTTP ${goneResume.status}`);

  // 8. Logout
  const logout = await request("/api/auth/logout", { method: "POST" });
  check("Logout succeeds", logout.status === 200, `HTTP ${logout.status}`);
  check("Logout clears auth cookies", cookieJar.size === 0, [...cookieJar.keys()].join(", ") || "cleared");
  const afterLogout = await request("/api/auth/me");
  check("Logged-out session is rejected", afterLogout.status === 401, `HTTP ${afterLogout.status}`);
  const afterLogoutRefresh = await request("/api/auth/refresh", { method: "POST" });
  check("Logged-out refresh token is rejected", afterLogoutRefresh.status === 401, `HTTP ${afterLogoutRefresh.status}`);

  console.log(`\n${results.length - failures}/${results.length} checks passed.`);
  if (failures > 0) {
    console.log(`${failures} check(s) failed. Fix these before deploying.\n`);
    process.exit(1);
  }
  console.log("All checks passed. API is ready to deploy.\n");
})().catch(async (err) => {
  console.error("\nPre-deploy check crashed:", err?.message || err);
  try {
    await cleanup();
  } catch {}
  process.exit(1);
});
