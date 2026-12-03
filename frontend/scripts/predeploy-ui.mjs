/**
 * Pre-deploy browser smoke test.
 * Start the frontend and API first, then:
 *   npm run predeploy:ui
 *
 * Requires CHROME_PATH or a Chrome/Chromium binary in a common location.
 * Uses the QA account created by backend/scripts/predeploy-test.js.
 */
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";

const BASE = (process.env.WEB_URL || "http://localhost:5173").replace(/\/+$/, "");
const API = (process.env.API_URL || "http://localhost:5000").replace(/\/+$/, "");
const EMAIL = process.env.TEST_EMAIL || "qa.predeploy@applied.local";
const PASSWORD = process.env.TEST_PASSWORD || "";
const COMPANY = "UI Predeploy Co";

const chrome = [
  process.env.CHROME_PATH,
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].find((candidate) => candidate && existsSync(candidate));

if (!chrome) {
  console.error("No Chrome/Chromium found. Set CHROME_PATH.");
  process.exit(1);
}

if (!PASSWORD) {
  console.error("TEST_PASSWORD is required. Set it in the shell before running.");
  process.exit(1);
}

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
};

// Ensure the QA account exists even on a fresh database.
try {
  await fetch(API + "/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Predeploy QA", email: EMAIL, password: PASSWORD }),
  });
} catch {}

const browser = await chromium.launch({
  executablePath: chrome,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error" && !msg.text().includes("401")) {
    consoleErrors.push(msg.text());
  }
});

try {
  // Landing
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  const headline = await page.locator("h1").first().innerText();
  check("Landing renders the hero", /Every application/i.test(headline), headline.replace(/\s+/g, " ").slice(0, 60));
  check(
    "Landing product screenshot loads",
    (await page.locator('img[src="/landing/hero-dashboard.webp"]').first().evaluate((el) => el.complete && el.naturalWidth > 0).catch(() => false)),
  );

  // Signup page
  await page.goto(BASE + "/register", { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  check("Signup page renders", (await page.getByRole("heading", { name: "Create your account" }).count()) === 1);
  check("Signup page has a Back route", (await page.getByRole("link", { name: /^←?\s*Back$/ }).count()) === 1);
  await page.getByRole("button", { name: "Create account" }).click();
  check("Signup validation rejects an empty form", (await page.locator("#register-name-error").count()) === 1);
  await page.getByRole("link", { name: /^←?\s*Back$/ }).click();
  await page.waitForURL(BASE + "/", { timeout: 10000 });
  check("Back route works", page.url() === BASE + "/");
  await page.goto(BASE + "/register", { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  await page.getByRole("link", { name: "Sign in", exact: true }).click();
  await page.waitForURL("**/login", { timeout: 10000 });

  // Login page
  check("Sign-in page opens", page.url().endsWith("/login"));
  check("Sign-in page has a Back route", (await page.getByRole("link", { name: /^←?\s*Back$/ }).count()) === 1);
  await page.locator("#login-email").fill(EMAIL);
  await page.locator("#login-password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("**/dashboard", { timeout: 15000 });
  check("Login lands on the dashboard", page.url().endsWith("/dashboard"));
  await page.goto(BASE + "/login", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  check("Authenticated users are redirected away from /login", page.url().endsWith("/dashboard"));

  // Dashboard
  await page.waitForTimeout(700);
  check("Dashboard greeting renders", (await page.getByRole("heading", { level: 1 }).innerText()).length > 0);
  check("Dashboard sidebar is present", (await page.locator("aside nav a").count()) >= 4);
  check("Deadline ruler is present", (await page.locator('section[aria-labelledby="deadline-ruler-title"]').count()) === 1);

  // Create an application via the real form
  await page.getByRole("link", { name: "Add application" }).first().click();
  await page.waitForURL("**/applications/new");
  check("Add application form opens", page.url().endsWith("/applications/new"));
  check("No false validation error on load", (await page.locator("#app-company-error").count()) === 0);

  await page.locator("#app-company").fill(COMPANY);
  await page.locator("#app-role").fill("UI Smoke Intern");
  await page.locator("#app-platform").selectOption("LinkedIn");
  await page.locator("#app-duration").fill("3 months");
  await page.locator("#app-pay-amount").fill("30000");
  await page.getByRole("button", { name: "Save application" }).click();
  await page.waitForURL(/\/applications\/[a-f0-9]{24}$/, { timeout: 15000 });
  const appId = page.url().split("/").pop();
  check("Application saves and opens the detail page", Boolean(appId), appId);

  // Session cookie for API setup/teardown
  const sid = (await context.cookies()).find((c) => c.name === "sid")?.value;
  const api = async (path, options = {}) => {
    const res = await fetch(API + path, {
      ...options,
      headers: { "Content-Type": "application/json", Cookie: `sid=${sid}`, ...(options.headers || {}) },
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, json, text };
  };

  // Add a reply through the API, then use the dashboard's Mark as done action
  const reply = await api(`/api/applications/${appId}/replies`, {
    method: "POST",
    body: JSON.stringify({
      type: "assessment",
      receivedDate: new Date().toISOString(),
      deadline: new Date(Date.now() + 86400000).toISOString(),
      notes: "UI predeploy reply.",
    }),
  });
  check("Reply can be created for the UI record", reply.status === 201, `HTTP ${reply.status}`);

  await page.goto(BASE + "/dashboard", { waitUntil: "networkidle" });
  await page.waitForTimeout(700);
  check("Status donut is present once data exists", (await page.locator('[role="img"][aria-label*="applications by status"]').count()) === 1);
  const row = page.getByRole("button", { name: `Mark as done for ${COMPANY}` });
  check("New deadline appears in Needs attention", (await row.count()) === 1);
  await row.first().click();
  await page.waitForTimeout(1200);
  check("Mark as done succeeds from the dashboard", (await page.locator("[data-sonner-toast]").allTextContents()).some((t) => /done/i.test(t)));

  // Filter/search UI
  await page.getByRole("link", { name: "Applications", exact: true }).first().click();
  await page.waitForURL("**/applications");
  const exportButton = page.getByRole("button", {
    name: "Download for Google Sheets",
  });
  await exportButton.waitFor({ state: "visible", timeout: 10000 });
  check("Applications export button is present", (await exportButton.count()) === 1);
  await page.locator("#desktop-search-input").fill(COMPANY);
  await page.waitForTimeout(700);
  check("Application search filters to the UI record", (await page.getByText(COMPANY).count()) >= 1);

  // Theme toggle
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.waitForTimeout(300);
  check("Theme toggles to light", (await page.evaluate(() => document.documentElement.dataset.theme)) === "light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await page.waitForTimeout(300);
  check("Theme toggles back to dark", (await page.evaluate(() => document.documentElement.dataset.theme)) === "dark");

  // Route transition
  await page.getByRole("link", { name: "Jobs", exact: true }).first().click();
  await page.waitForURL("**/jobs", { timeout: 10000 });
  const anim = await page.locator(".page-enter").evaluate((el) => getComputedStyle(el).animationName).catch(() => "");
  check("Route slide animation runs", anim === "page-slide-in", anim);

  check("No console errors after login", consoleErrors.length === 0, consoleErrors.slice(0, 2).join(" | "));

  // Cleanup
  const del = await api(`/api/applications/${appId}`, { method: "DELETE" });
  check("UI test application cleaned up", del.status === 200, `HTTP ${del.status}`);
} catch (err) {
  check("Browser smoke run", false, err?.message?.slice(0, 200) || String(err));
} finally {
  // Best-effort cleanup even after a failure
  try {
    const sid = (await context.cookies()).find((c) => c.name === "sid")?.value;
    if (sid) {
      const apps = await fetch(API + "/api/applications?search=UI%20Predeploy&limit=10", {
        headers: { Cookie: `sid=${sid}` },
      }).then((r) => r.json());
      for (const app of apps.applications || []) {
        await fetch(API + "/api/applications/" + app._id, {
          method: "DELETE",
          headers: { Cookie: `sid=${sid}` },
        });
      }
    }
  } catch {}
  await browser.close();
}

console.log(`\n${failures === 0 ? "All UI checks passed." : `${failures} UI check(s) failed.`}\n`);
process.exit(failures === 0 ? 0 : 1);
