# Demo guide

A two-minute walkthrough for a reviewer, and the commands to reproduce the data it uses.

## 1. Seed a demo account

From `backend/`, with `MONGO_URI` set in `.env`:

```bash
SEED_EMAIL=demo@example.com \
SEED_PASSWORD='<choose-a-demo-password>' \
SEED_NAME='Demo User' \
npm run seed
```

The seed script refuses to run when `NODE_ENV=production`. It creates or reuses the account and replaces its applications with ten realistic ones (offers, rejections, pending interviews, overdue assessments, different platforms and pay types).

Run the backend and frontend as described in the root README, then sign in with the seeded credentials.

## 2. What to look at, in order

| Step | Where | What to say |
|---|---|---|
| 1 | `/` | The landing page. The right-hand preview is the real deadline ruler: 14 days, one dot per deadline, and today's agenda. |
| 2 | `/login` and `/register` | Full-page auth with a Back to landing link. Sign-in and sign-up switch in place. `/?auth=login` still opens the legacy dialog for session-expiry flows. |
| 3 | `/dashboard` | Five KPIs, then the ruler. Click another day (or use arrow keys) and the agenda changes. |
| 4 | Dashboard → Needs attention | Mark a row done. It fades out, the count drops, the list refetches, and the toast confirms. Stop the backend to see the rollback and error toast. |
| 5 | `/applications` | Search and filter by deadline, status, platform and replies. Pending cards show the reply type and due chip; "Done" completes the reply in place. |
| 6 | `/applications/:id` | Details and the reply timeline. Edit a reply deadline; the application status derives itself again. |
| 7 | `/resumes` | Empty state explains what a resume is used for. Upload a PDF/DOCX to trigger extraction and AI parsing. |
| 8 | `/jobs` | With a parsed resume selected, run a search. Results are deduplicated, scored and filterable. Open a listing, confirm "Did you apply?", and the job becomes an application. |
| 9 | Theme toggle | Both themes use the same tokens; no hardcoded page colours. |
| 10 | Resize to 375 px | Bottom navigation, filter sheet, stacked cards and a scrollable ruler. |

## 3. Known external dependencies

The demo works fully offline for applications, replies, stats, the ruler and the landing page. These need credentials:

- **Resume upload/download** — Cloudinary.
- **AI parsing and AI ranking** — `ANTHROPIC_API_KEY` or `GOOGLE_API_KEY`. Without one, parsing returns `ai_unavailable` and jobs fall back to the local scorer.
- **Job results** — any subset of `ADZUNA_*`, `JSEARCH_API_KEY`, `JOOBLE_API_KEY`, `CAREERJET_API_KEY`; providers without keys are skipped.

## 4. Quality checks

```bash
cd frontend
npm run lint
npm run build
```

```bash
cd backend
npm run lint
npm test
npm run jobs:test
```

Accessibility was checked with axe-core (WCAG 2.0/2.1 A + AA) on landing, dashboard, applications, detail, jobs and resumes: **0 violations**.

## 5. Pre-deploy scripts

With the backend and frontend dev servers running:

```bash
cd backend  && TEST_PASSWORD='<qa-password>' npm run predeploy
cd frontend && TEST_PASSWORD='<qa-password>' npm run predeploy:ui
```

The API script uses `qa.predeploy@applied.local` (override with `TEST_EMAIL` / `TEST_PASSWORD`), verifies 37 checks including a real PDF upload and AI parse, and cleans its records. The UI script uses the same account to test the form, ruler, donut, mark-as-done, theme toggle and route slide, then deletes its application.

Screenshots used by the README live in [`screenshots/`](screenshots/).
