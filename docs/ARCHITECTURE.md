# Architecture

Applied is a decoupled React client and Express API with MongoDB as the store and Redis for auth sessions and counters.

```text
Browser ── JWT cookies ──► Vite proxy (dev) / Vercel rewrite (prod) ──► Express ──► MongoDB
                                                                         ├─► Redis (sessions, rate limits, assistant memory)
                                                                         ├─► Cloudinary
                                                                         ├─► Claude / Gemini
                                                                         └─► six job boards
```

## Request lifecycle (backend)

1. `helmet()` security headers, `morgan` logs, CORS limited to `CLIENT_URL`, JSON bodies capped at 64 kB, `cookie-parser` reads auth cookies.
2. `isAuthenticated` verifies the `access_token` JWT (signature, issuer, audience, type, expiry), checks the `applied:auth:sess:<sid>` Redis session, loads the user, and attaches `req.user` / `req.auth`.
3. `GET /api/health` bypasses rate limiters and pings Redis; everything else runs through the Redis-backed general limiter (300 / 15 min).
4. Route-specific limiters: auth 10 / 15 min, refresh 60 / 15 min, job search 10 / hour plus a 5-per-24-hour rolling user quota, resume upload/reparse limits.
5. `validate` / `validateQuery` run Zod schemas and `validateObjectId` guards path ids.
6. Controllers return JSON; the central `errorHandler` normalises Zod, Mongoose and thrown errors and hides stack traces in production.

## Data model

### `User`

| Field | Notes |
|---|---|
| `name` | max 60 |
| `email` | unique, lowercased, regex validated |
| `password` | bcrypt hash, `select: false` |

Auth sessions live in Redis, not MongoDB:

| Key | Type | TTL | Contents |
|---|---|---|---|
| `applied:auth:sess:<sid>` | Hash | 7 days | `userId`, hashed refresh token, previous hash, rotation time, UA/IP |
| `applied:auth:user:<userId>:sessions` | Set | 7 days | Active session ids for logout-all |
| `applied:assistant:mem:<sid>` | String | 30 min | Compact assistant context |
| `applied:rl:*` | String | Per limiter | Shared `express-rate-limit` counters |

### `Application`

| Field | Notes |
|---|---|
| `userId` | indexed owner |
| `companyName`, `role`, `appliedFrom` | required, length capped |
| `pay` | `{ type: yearly \| monthly \| onetime, amount }` |
| `duration`, `skills`, `description`, `notes`, `jobLink` | optional |
| `status` | `applied \| in-process \| offer \| rejected` |
| `appliedDate` | never in the future |
| `resumeId` | optional link to a resume |
| `replies[]` | embedded subdocuments |

Reply subdocument: `type` (`assessment \| assignment \| interview \| offer \| rejection \| other`), `receivedDate`, optional `deadline` (must not precede `receivedDate`), `completed`, `notes`.

Indexes: `{ userId, appliedDate }`, `{ userId, companyName }`, `{ userId, status }`.

Status is derived in `utils/deriveStatus.js` after every reply mutation: no replies → `applied`; any open reply → `in-process`; latest offer/rejection → `offer` / `rejected`.

### `Resume`

`label`, `fileName`, `fileType` (`pdf` / `docx`), `fileSize` (≤ 5 MB), `storagePublicId` (hidden), `isDefault` (one per user), `parseStatus`, `parseError`, `extractedText` (hidden), `skills[]`, `roleTitles[]`, `experienceYears`, `locationPreference`, `rawParsedProfile`.

### `JobSearchCache`

Keyed by `{ userId, resumeId, profileHash, searchHash }`; stores normalised filters, queries, ranked jobs, facets, provider status and `rankedBy` (`ai` / `local`). A TTL index expires entries after six hours by default.

### `JobSearchUsage`

One document per search with a TTL index; backs the rolling daily search limit.

## API

| Module | Method | Endpoint |
|---|---|---|
| Auth | `POST` | `/api/auth/register` |
| | `POST` | `/api/auth/login` |
| | `POST` | `/api/auth/logout` |
| | `GET` | `/api/auth/me` |
| Stats | `GET` | `/api/stats` |
| Applications | `GET` | `/api/applications` (`search`, `status`, `appliedFrom`, `deadline`, `due`, `replied`, `sort`, `page`, `limit`) |
| | `POST` | `/api/applications` |
| | `GET` | `/api/applications/:id` |
| | `PUT` | `/api/applications/:id` |
| | `DELETE` | `/api/applications/:id` |
| Replies | `POST` | `/api/applications/:id/replies` |
| | `PATCH` | `/api/applications/:id/replies/:replyId` |
| | `DELETE` | `/api/applications/:id/replies/:replyId` |
| Resumes | `GET` / `POST` | `/api/resumes` |
| | `GET` / `PATCH` / `DELETE` | `/api/resumes/:id` |
| | `POST` | `/api/resumes/:id/reparse` |
| | `GET` | `/api/resumes/:id/download` |
| Jobs | `POST` | `/api/jobs/search` |
| | `GET` | `/api/jobs/searches/latest` |
| | `GET` | `/api/jobs/searches/:searchId/jobs` |
| | `POST` | `/api/jobs/track` |
| Health | `GET` | `/api/health` |

### Stats response

`GET /api/stats` runs a single `$facet` aggregation and returns:

```json
{
  "total": 10,
  "replied": 8,
  "noReply": 2,
  "replyRate": 80,
  "byStatus": { "applied": 2, "in-process": 6, "offer": 1, "rejected": 1 },
  "repliesByType": { "assessment": 3, "interview": 5, "offer": 1, "rejection": 1, "other": 2 },
  "deadlines": {
    "pending": 6,
    "overdue": 1,
    "dueSoon": 5,
    "next14": [
      { "applicationId": "…", "replyId": "…", "companyName": "Zerodha", "role": "…", "type": "interview", "deadline": "…" }
    ]
  },
  "byPlatform": [{ "platform": "LinkedIn", "total": 3, "replied": 3, "replyRate": 100 }],
  "attention": [],
  "attentionTotal": 6
}
```

`next14` starts at local midnight today and covers 14 days. It exists specifically for the dashboard's deadline ruler; `attention` stays focused on the shorter "needs attention" window. `overdue` and `dueSoon` use calendar-day boundaries (missed = before today, this week = today through today + 7), so a deadline due today is never counted as missed after its clock time passes.

## Deadline ruler

`frontend/src/components/dashboard/DeadlineRuler.jsx`

- Builds 14 consecutive local dates from today.
- Groups `deadlines.next14` by local `YYYY-M-D`.
- Renders the days as a `radiogroup`: each day is a button with `aria-checked`, a full-date `aria-label`, and arrow / Home / End keyboard movement.
- Today is outlined when unselected, filled with primary when selected.
- The agenda lists the selected day's deadlines; each row is one link to `/applications/:id/replies`.
- If the selected day is empty, it offers a jump to the first day that has deadlines.
- Horizontally scrollable on narrow screens; a 14-column grid on desktop.

## Job pipeline

1. **Query builder** turns the resume profile (skills, roles, experience, location) plus filters into provider-specific queries.
2. **Fetch** providers in parallel with timeouts: Adzuna, JSearch, Jooble, Careerjet, Himalayas, RemoteOK. Missing API keys simply disable that provider.
3. **Normalise** heterogeneous payloads into a single job shape.
4. **Dedupe** strips tracking parameters and hashes company + title + canonical URL.
5. **Score** with Claude/Gemini when available (`matchScore` 0–100 and a one-sentence reason); otherwise the local Jaccard/keyword scorer.
6. **Cache** the result in `JobSearchCache` and expose facets for the result filters.
7. **Track** copies a listing into an `Application` with pay, source and URL.

## Frontend

- `App.jsx` lazy-loads every page; the dev-only styleguide is tree-shaken from production.
- `AuthContext` calls `/api/auth/me`, keeps the non-sensitive `session-hint` flag, and opens the auth dialog on a 401. The API client silently calls `/api/auth/refresh` once and retries the original request; Web Locks plus a localStorage timestamp prevent concurrent tabs from racing the rotation.
- `ThemeContext` stores `applied-theme`, follows the OS only when the user has not chosen, and writes `data-theme` on `<html>`.
- TanStack Query keys are centralised in `api/queryKeys.js`; mutations invalidate the list, detail and stats keys.
- `ApplicationCard` and the dashboard KPI/insight cards share `useCardFx` (tilt + cursor glow), enabled only for fine pointers and disabled under reduced motion.
- `DeadlineRuler` reuses the same flat card surface and tokens; no chart or calendar dependency.

## Security notes

- Passwords: bcrypt, cost 12.
- Auth: 15-minute access JWT and 7-day refresh JWT, both `HttpOnly`, `SameSite=Lax` (or `None` cross-site), `Secure` in production. Access is `Path=/`; refresh is scoped to `/api/auth`.
- Sessions: a fresh Redis session id on every login; refresh tokens are hashed at rest, rotated on use, and replayed tokens revoke the session. Logout and logout-all delete Redis state, so revocation is immediate.
- Redis failures fail auth closed; rate limiting fails open so the API stays available.
- Uploads: Multer memory storage, 5 MB cap, PDF/DOCX only, Cloudinary raw storage with signed downloads.
- Input: Zod on body and query, 24-hex ObjectId guard, 10 kB JSON cap.
- Errors: production responses never include stack traces.
- Rate limits: auth, general API, resume, job search and per-user daily search quota.
