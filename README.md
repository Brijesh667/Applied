# Applied

> A calm job and internship tracker for students and early-career applicants.

[![Build](https://img.shields.io/badge/build-passing-brightgreen.svg)]()
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)]()
[![Accessibility](https://img.shields.io/badge/axe-0%20violations-success.svg)]()

Applied replaces the spreadsheet, the notes app, and the half-dozen job boards you keep open with one quiet place: every application, every reply, and the next 14 days of deadlines on a single ruler.

![Landing page](docs/screenshots/landing-desktop.png)

---

## What it does

| | |
|---|---|
| **Deadline ruler** | A 14-day strip on the dashboard. Every day shows how many deadlines sit on it; selecting a day lists the company, role, reply type and due state. Arrow keys move between days. |
| **Applications log** | Search, filter by deadline, status, platform and replies, sort, and mark a reply done without opening the application. |
| **Reply timelines** | Assessments, assignments, interviews, offers and rejections with received dates, deadlines, notes and completion state. Status derives itself from the latest reply. |
| **Needs attention** | Overdue and this-week deadlines in one plain-text list, with optimistic mark-as-done and rollback on failure. |
| **Job search** | Upload a resume, pick it, and search six job boards at once. Results are deduplicated and ranked against the resume's skills, with a local scorer as a no-AI fallback. |
| **One-click tracking** | Apply on the source site, confirm "Did you apply?", and the listing becomes a tracked application with pay and link filled in. |
| **Resumes** | PDF/DOCX upload, text extraction, AI-parsed skills and target roles, manual edits, default resume and signed downloads. |
| **Dedicated auth pages** | Full sign-in and sign-up pages with a back route to the landing page, plus the legacy `?auth=login` dialog for session-expiry prompts. |
| **JWT sessions with Redis** | Short-lived access JWT + rotated refresh JWT in `HttpOnly` cookies, backed by Redis sessions. No token in `localStorage`. |

### Screens

| Dashboard | Applications |
|---|---|
| ![Dashboard](docs/screenshots/dashboard-desktop.png) | ![Applications](docs/screenshots/applications-desktop.png) |

| Application detail | Landing |
|---|---|
| ![Application detail](docs/screenshots/application-detail.png) | ![Landing page](docs/screenshots/landing-desktop.png) |

| Mobile dashboard | Sign in |
|---|---|
| ![Mobile dashboard](docs/screenshots/dashboard-mobile.png) | ![Sign-in page](docs/screenshots/login.png) |

| Create account | Sign in on mobile |
|---|---|
| ![Create-account page](docs/screenshots/register.png) | ![Mobile sign-in](docs/screenshots/login-mobile.png) |

---

## Stack

**Frontend** — React 18, Vite 6, Tailwind CSS v4 with semantic token variables, TanStack Query v5, React Router v7, Motion, Lucide, Sonner, self-hosted Schibsted Grotesk and Geist Variable, with Geist on the landing display.

**Backend** — Node.js (ES modules), Express 5, MongoDB + Mongoose, Redis with `jsonwebtoken`, `cookie-parser` and `rate-limit-redis`, Zod, bcrypt, Helmet, rate limiters, Multer, Cloudinary, `pdf-parse`, `mammoth`, Anthropic Claude / Google Gemini for resume parsing and ranking, OpenCode Go for the assistant, and six job APIs.

**Design** — violet-night tokens, a fixed text-only dashboard sidebar, plain-text KPI/status labels, a CSS status donut, Geist display headings on the landing, reduced-motion support. The full system lives in [`frontend/DESIGN.md`](frontend/DESIGN.md).

---

## Architecture

```mermaid
flowchart LR
    Browser["React 18 + Vite<br/>JWT cookies"]
    Proxy["Vite proxy / Vercel rewrite<br/>(/api/*)"]
    API["Express 5<br/>REST + JWT sessions"]
    DB[("MongoDB Atlas")]
    Cloud["Cloudinary<br/>resume files"]
    AI["Claude / Gemini<br/>OpenCode Go"]
    Jobs["Adzuna · JSearch · Jooble<br/>Careerjet · Himalayas · RemoteOK"]

    Browser --> Proxy --> API
    API --> DB
    API --> Cloud
    API --> AI
    API --> Jobs
```

- JWT auth: `POST /api/auth/login` sets `HttpOnly` `access_token` and `refresh_token` cookies. `POST /api/auth/refresh` rotates them, and Redis stores the session so logout revokes access immediately.
- Validation: Zod schemas per route, MongoDB indexes for list and stats queries.
- Stats: one `$facet` aggregation returns KPIs, status counts, reply types, platforms, pending deadlines and the ruler window.
- Jobs: query builder → parallel provider fetch → normalize → dedupe → AI or local score → cache (TTL).
- Full details: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

---

## Run it locally

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill the values
npm run dev              # http://localhost:5000
```

Minimum `.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/applied
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=<at-least-32-random-characters>
JWT_REFRESH_SECRET=<a-different-32-plus-character-secret>
CLIENT_URL=http://localhost:5173
```

Redis is required. Start a local instance with `docker compose up -d redis` from the repository root.

Seed a demo account with realistic applications and replies:

```bash
SEED_EMAIL=demo@example.com SEED_PASSWORD='<choose-a-demo-password>' SEED_NAME='Demo User' npm run seed
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev              # http://localhost:5173
```

Vite proxies `/api` to `http://127.0.0.1:5000`. For a separate API host, set `VITE_API_URL` in `frontend/.env`.

### 3. Optional services

Cloudinary is needed for resume upload/download. An Anthropic or Google key enables AI parsing and ranking; without one, resume parsing reports `ai_unavailable` and job ranking falls back to the local scorer. Job board keys are optional individually — providers without keys are skipped.

---

## Quality checks

```bash
cd frontend && npm run lint && npm run build
cd backend  && npm run lint && npm test && npm run jobs:test
```

End-to-end pre-deploy checks (with both dev servers running):

```bash
cd backend  && npm run check:indexes && TEST_PASSWORD='<qa-password>' npm run predeploy
cd frontend && TEST_PASSWORD='<qa-password>' npm run predeploy:ui
```

`predeploy` exercises auth, application/reply CRUD, stats, PDF upload + AI parsing, reparse, signed download, job search, tracking and deletes. `predeploy:ui` logs in with the QA account, creates an application through the form, verifies the ruler/donut/attention actions, theme toggle and route transition, then cleans up.

- Frontend lint: 0 errors, 0 warnings.
- Production build: succeeds; the landing route is lazy-loaded and no longer ships the WebGL hero effect.
- Accessibility: axe-core reports **0 WCAG 2.0/2.1 A and AA violations** on the landing page (light and dark, 1440 and 390 wide), dashboard (light and dark), applications, application detail, jobs and resumes.
- All interaction and scroll motion respects `prefers-reduced-motion`.

---

## Project layout

```text
Applied/
├── backend/
│   ├── scripts/            # seed, smoke, index checks, job self-test
│   └── src/
│       ├── config/ controllers/ middleware/ models/ routes/ services/ validators/
│       └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/            # fetch client, endpoints, query keys
│   │   ├── components/     # applications, auth, dashboard, jobs, landing, layout, resumes, ui
│   │   ├── context/ hooks/ lib/ pages/ styles/
│   │   └── registry/       # optional StashUI/Aceternity motion pieces
│   └── DESIGN.md
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DEMO.md
│   └── screenshots/
└── README.md
```

---

## Design decisions

| Decision | Why |
|---|---|
| **Deadline ruler instead of a Kanban board** | Job hunting is constrained by dates, not by columns. A 14-day strip answers "what is due next" in one glance. |
| **No reply-rate percentage** | A low percentage demoralises and is not actionable. Applied shows what needs preparing instead. |
| **Flat surfaces, one accent** | Cards are paper with a 1px rule. Blue means primary action, focus, or time pressure — nothing else. |
| **Text-only status chips** | Status never relies on colour alone; every chip carries a label. |
| **JWT + Redis sessions** | `HttpOnly` cookies keep tokens away from JavaScript; the Redis session gives immediate logout and refresh rotation, which plain stateless JWTs cannot do. |
| **Sidebar owns the shell** | Add application, theme switch and the user profile live in the desktop rail, so they are available on every page. The main area stays focused on the current screen. |
| **Dedicated auth pages with a dialog fallback** | `/login` and `/register` are full pages with a back route. The URL-driven dialog remains for session-expiry and legacy `?auth=login` links. |
| **INR by default** | Indian student internships, `Intl.NumberFormat("en-IN")`, ₹ grouping. |

The public landing is composed from StashUI's `resizable-navbar`, `container-scroll-animation`, `bento-grid`, `stats-section`, `faq-search` and `footer-bento`; the dashboard and app actions render through the StashUI button primitive. The dashboard deliberately uses no decorative icons and no pill chips: numbers, text and colour rules carry the hierarchy. The dashboard ruler pattern was informed by StashUI's `mini-calendar` interaction (day strip + agenda), then rebuilt with native `Date` and the project's tokens so it adds no dependency.

---

## Deployment

- Frontend: Vercel. `frontend/vercel.json` rewrites `/api/*` to the backend and all other paths to `index.html`.
- Backend: a persistent Node host (Render, Railway, Fly.io, VPS). It cannot run as a Vercel serverless function because of Redis-backed auth, in-memory search tracking and uploads.
- Set `COOKIE_SAMESITE=none` and `TRUST_PROXY=1` when frontend and backend are on different domains.

See [`docs/DEPLOY.md`](docs/DEPLOY.md) for the environment checklist.

---

## License

MIT. Built with discipline.
