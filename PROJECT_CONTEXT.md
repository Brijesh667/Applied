# Project Context: Applied

> Canonical technical documentation lives in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). This file is the short orientation.

Applied is a full-stack job and internship tracker for students. It replaces the spreadsheet with one list of applications, one reply timeline per application, and a 14-day deadline ruler on the dashboard.

## Stack

- **Frontend** — React 18, Vite 6, Tailwind CSS v4, TanStack Query v5, React Router v7, Motion, Lucide, Sonner.
- **Backend** — Node.js, Express 5, MongoDB + Mongoose, Redis, JWT (`jsonwebtoken`) with `cookie-parser`, Zod, bcrypt, Helmet, Multer, Cloudinary.
- **Integrations** — Anthropic Claude / Google Gemini for resume parsing and job ranking; OpenCode Go (DeepSeek V4.1 Flash) tool calling for the in-app assistant; Adzuna, JSearch, Jooble, Careerjet, Himalayas and RemoteOK for job listings.
- **Hosting** — Vercel for the client, a persistent Node host for the API, MongoDB Atlas for data, and a managed Redis for sessions and rate limits.

## Screens

| Route | What it does |
|---|---|
| `/` | Public landing: always-dark marketing stage with a product-screen hero, feature bento, why-a-tracker stats, searchable FAQ and bento footer. |
| `/login`, `/register` | Dedicated auth pages with a Back to landing link. The legacy `?auth=login` dialog remains for session-expiry prompts. |
| `/dashboard` | Five KPIs, 14-day deadline ruler, needs attention queue, status distribution, replies by type, where you applied, recent applications. |
| `/applications` | Search, deadline/status/platform/replies filters, sort, infinite scroll, inline mark-as-done. |
| `/applications/new` and `/:id/edit` | One form for create and edit with URL, pay and resume fields. |
| `/applications/:id` | Details panel and reply timeline; replies create/update/delete derive the application status. |
| `/applications/:id/replies` | Full reply history, pending-first ordering. |
| `/jobs` | Resume-driven search across six boards, deduplication, AI or local match scoring, track-as-application flow. |
| `/resumes` | Upload PDF/DOCX, extract and parse text, edit skills and roles, default resume, signed download. |

## Core flows

1. **Auth** — `POST /api/auth/login` creates a Redis session and sets `HttpOnly` `access_token` (15 min JWT) and `refresh_token` (7 day JWT) cookies. `POST /api/auth/refresh` rotates them; logout deletes the Redis session so access is revoked immediately. The client never stores a token; a `session-hint` flag avoids a landing flash.
2. **Applications and replies** — Zod validates payloads; after every reply mutation `deriveStatus()` sets `applied`, `in-process`, `offer` or `rejected`. Query invalidation refreshes list, detail and stats.
3. **Stats and ruler** — `/api/stats` runs one `$facet` aggregation. It returns KPIs, status counts, reply types, platforms, attention items and `deadlines.next14`. Calendar-day boundaries are used for missed/this-week counts and the ruler.
4. **Resumes** — Multer buffers the file, Cloudinary stores it, `pdf-parse`/`mammoth` extract text, and Claude or Gemini returns skills, roles, experience and location. Parsing degrades to `ai_unavailable` without a key.
5. **Jobs** — resume profile → queries → parallel providers → normalise → dedupe → AI/local score → cache → track.
6. **Assistant** — a paste or question goes to `POST /api/assistant/message`; OpenCode Go calls user-scoped tools, saves applications or answers from the user's data, and returns concise text plus safe action summaries. Only a tiny draft/last-result context is stored in Redis under the session id; chat history never goes to the model.

## Design and quality

- `frontend/DESIGN.md` is the visual source of truth: violet-night tokens, Geist on the landing, Schibsted in the app, a fixed text-only sidebar with the Ask Applied and Add application actions plus profile, plain-text KPI/status language, one primary action per context, reduced-motion support.
- Frontend lint is clean and the production build succeeds.
- Backend has `npm test` (26 tests), `npm run jobs:test`, and an auth/refresh/logout predeploy flow.
- axe-core reports 0 WCAG 2.0/2.1 A/AA violations on landing (1440, 768, 375), dashboard, applications, detail, jobs and resumes.
- Real screenshots are in [`docs/screenshots`](docs/screenshots).

## Changes in v4

> Theme v7 (current): violet night replaces the previous palettes. The dashboard uses a fixed text-only sidebar, plain-text KPI/status language and a CSS donut; the landing uses Geist and a black violet/fuchsia stage. New product captures live in `frontend/public/landing/`.

- Added the dashboard **Deadline Ruler** backed by `deadlines.next14`, with day selection, keyboard movement, agenda and mobile scrolling.
- Fixed the stats overdue/due-soon split so a deadline due today is not counted as missed after its time passes.
- Unified buttons: every app action renders through the StashUI button primitive; the landing uses the shadcn/StashUI button directly.
- Restored the underline navigation in the app and removed the segmented-pill look.
- Rebuilt the public landing as a StashUI-catalogue dark stage: resizable navbar, scroll-flattening product hero with real captures, feature bento, stats band, searchable FAQ and bento footer. No decorative chips or eyebrow pills.
- Rebuilt application card footers into one action row, fixed dashboard role truncation, added empty-state icons and teaching strips for Jobs and Resumes.
- Added `tailwind-merge` to `cn()` so component class overrides are deterministic.
- Removed mount autofocus from the application form (it caused an immediate false validation error), fixed the Button ref warning, added a favicon.
- Added the Applied Assistant: a StashUI chat drawer that saves pasted job posts, answers application/deadline/resume questions and updates records through OpenCode Go tools. No chat history is sent to the model; Redis keeps only a draft, the last application and the last result list.
- Replaced MongoDB-backed `express-session` auth with JWT access/refresh tokens in `HttpOnly` cookies and Redis sessions, including rotation, reuse detection, logout-all and Redis-backed rate limiting.
- Added `docs/ARCHITECTURE.md`, `docs/DEMO.md`, real screenshots and backend tests.
