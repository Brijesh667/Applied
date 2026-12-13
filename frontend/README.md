# Applied — frontend

React 18 + Vite client for [Applied](../README.md). One design system, two themes, no component library at runtime.

## Run

```bash
npm install
npm run dev      # http://localhost:5173, /api proxied to :5000
npm run build
npm run preview
npm run lint
```

`VITE_API_URL` can point at a separate API host; leave it empty when the API is proxied on the same origin.

## Structure

```text
src/
├── api/            fetch client (401 handler, FormData support), endpoints, query keys
├── components/
│   ├── applications/  card, filter bar + sheet, detail panel, replies, reply form, form fields
│   ├── auth/          URL-driven dialog, login, register
│   ├── dashboard/     KPI strip, DeadlineRuler, NeedsAttention, CSS status donut, RepliesByType,
│   │                  RecentApplications, skeleton
│   ├── jobs/          search form, result filters, job card, apply button, tracking dialog
│   ├── landing/       navbar, scroll-flattening hero, feature bento, why stats,
│   │                  FAQ, bento footer
│   ├── layout/        AppShell, Sidebar, TopBar, UserMenu, BottomNav, route guards, errors, network
│   ├── resumes/       upload dialog, card, chip editor, edit dialog
│   └── ui/            Button, Input, Select, chips, dialogs, skeleton, logo, empty/error states
├── context/        AuthContext, ThemeContext
├── hooks/          query hooks, mutations, card effects, reveal, media query, pending apply
├── lib/            brand, token helpers, formatting, filters, landing copy
├── pages/           Landing, Dashboard, Applications, ApplicationDetail, ApplicationReplies,
│                   ApplicationForm, Jobs, Resumes, NotFound, Styleguide (dev only)
├── registry/       optional StashUI/Aceternity motion pieces (currently unused by routes)
└── styles/         Tailwind v4 entry, tokens, landing stage, card and button motion
```

## Routes

| Path | Notes |
|---|---|
| `/` | Public landing |
| `/login` | Dedicated sign-in page with a back link to the landing page |
| `/register` | Dedicated account-creation page; `?auth=login` on `/` still opens the legacy dialog for session-expiry flows |
| `/dashboard` | Protected: KPIs, 14-day deadline ruler, attention queue, status, replies, platforms, recent |
| `/applications` | Protected: URL-synced search/filter/sort, infinite scroll |
| `/applications/new` | Protected: create form |
| `/applications/:id` | Protected: details + reply timeline |
| `/applications/:id/edit` | Protected: edit form |
| `/applications/:id/replies` | Protected: all replies |
| `/jobs` | Protected: resume-driven aggregated search |
| `/resumes` | Protected: upload, parse, edit, default, download |
| `*` | 404 |

`/styleguide` exists only in development.

## Design system

The source of truth is [`DESIGN.md`](DESIGN.md). Short version:

- Tokens: `paper`, `surface`, `sunken`, `rule`, `ink`, `ink-soft`, `primary`, `primary-soft`, `primary-tint`, `danger*`, plus four status pairs. Light on `:root`, dark on `[data-theme="dark"]`.
- One family: Schibsted Grotesk variable, sentence case, tabular numbers for dates and money.
- Flat cards (surface + 1px rule, radius 12), buttons radius 8, chips full pill, dialogs 16.
- One violet primary action per context. Secondary is surface + rule. Danger is text-first. The dashboard uses a fixed text-only sidebar and avoids decorative icons/pill chips.
- Status is text, never colour alone.
- Motion answers an action; route changes use a 300ms slide/fade and a smooth scroll to the top. Reduced motion removes transforms, ripples and glow.

## Notes

- Auth uses `HttpOnly` JWT cookies; `src/api/client.js` sends `credentials: "include"`, silently refreshes once on a 401, retries the request, then calls the global 401 handler.
- The seeded `session-hint` flag prevents a landing-page flash while `/api/auth/me` resolves.
- The dashboard ruler is fed by `stats.deadlines.next14`; see [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md).
- The old WebGL landing effect (`ogl`) is no longer on any route, which cut the landing chunk roughly in half.
