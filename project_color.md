# Applied — Project Color Reference

This file is the single color reference for the Applied frontend. It describes the semantic color tokens, the light and dark themes, the StashUI effects, and which color is used on each page/component.

Use this file together with `frontend/DESIGN.md` and `frontend/src/styles/index.css`.

---

## 1. Theme model

Applied has two app themes:

| Theme | Scope | Look |
|---|---|---|
| Light | `:root` / `data-theme="light"` | Orchid / violet companion |
| Dark | `[data-theme="dark"]` | True black page + graphite surfaces + violet, fuchsia and status colors |
| Landing / Auth | `.landing-shell` and `[data-theme="dark"]` | Always dark; black stage with violet and multi-color glows |

The signed-in app opens in **dark** mode. Users can switch to light mode from the sidebar/header.

Important:

- The dark theme is **black with color accents**, not monochrome.
- The light theme remains the orchid/violet theme.
- The landing page and auth page are always dark and always black-based.
- Components should use semantic tokens and Tailwind token utilities. Do not add raw hex colors inside components.

Token utilities follow the pattern:

```txt
bg-paper        text-ink        border-rule
bg-surface      text-ink-soft  border-primary
bg-sunken       text-primary   border-primary-tint
bg-primary      text-on-primary
bg-primary-soft
bg-danger       text-danger
```

---

## 2. Core semantic tokens

### 2.1 Page, surface, text

| Token | Light | Dark | Tailwind utility | Used for |
|---|---|---|---|---|
| `--color-paper` | `#EDE7F8` | `#050505` | `bg-paper` | Page background, top bar, deadline ruler day cells |
| `--color-surface` | `#F6F1FF` | `#111113` | `bg-surface` | Cards, panels, dialogs, sidebar hover, inputs on focus, assistant panel |
| `--color-sunken` | `#E1D8F2` | `#080808` | `bg-sunken` | Input wells, segmented control track, reply-type badge, table bars track, hover rows |
| `--color-rule` | `#CDBFE6` | `#27272A` | `border-rule` | All borders and dividers |
| `--color-ink` | `#1E1233` | `#F5F5F5` | `text-ink` | Primary text, headings, card titles, active nav labels |
| `--color-ink-soft` | `#5B4A78` | `#A1A1AA` | `text-ink-soft` | Secondary text, role lines, meta text, legends, helper text |
| `--color-placeholder` | `#7B6A99` | `#71717A` | `text-placeholder` | Input placeholders, weekend day labels |

### 2.2 Primary / brand accent

| Token | Light | Dark | Tailwind utility | Used for |
|---|---|---|---|---|
| `--color-primary` | `#6D28D9` | `#8B5CF6` | `bg-primary`, `text-primary`, `border-primary` | Brand mark, primary buttons, active nav, selected ruler day, focus ring, links, KPI Applied |
| `--color-primary-hover` | `#5B21B6` | `#A78BFA` | `hover:bg-primary-hover` | Primary button hover, primary link hover |
| `--color-on-primary` | `#FFFFFF` | `#FFFFFF` | `text-on-primary` | Text/icons on a primary background |
| `--color-primary-soft` | `#E6DDFB` | `#211633` | `bg-primary-soft` | Soft accent backgrounds, assistant marks, active bottom-nav highlight, today chip |
| `--color-primary-tint` | `#B79BEA` | `#4C2F7A` | `border-primary-tint` | Subtle accent borders, icon borders |
| `--color-accent-2` | `#A21CAF` | `#E879F9` | `text-accent-2`, `bg-accent-2` | Fuchsia secondary highlight, KPI Got a reply, moving-border beam |

### 2.3 Danger

| Token | Light | Dark | Tailwind utility | Used for |
|---|---|---|---|---|
| `--color-danger` | `#B91C1C` | `#F87171` | `text-danger`, `bg-danger` | Missed deadlines, delete/logout, validation errors, error icon |
| `--color-danger-bg` | `#FBE4E4` | `#3A1520` | `bg-danger-bg` | Missed due chip, error bubble background |
| `--color-danger-tint` | `#E9A0A0` | `#7A2E3D` | `border-danger-tint` | Subtle danger border |
| `--color-danger-hover` | `#991B1B` | `#FCA5A5` | `hover:bg-danger-hover` | Danger button hover |

### 2.4 Due-soon accent

| Token | Light | Dark | Tailwind utility | Used for |
|---|---|---|---|---|
| `--color-due-soon` | `#EA580C` | `#FB923C` | `text-[var(--color-due-soon)]` | “This week” KPI number and top rule |
| `--color-due-soon-soft` | `rgb(234 88 12 / 0.2)` | `rgb(251 146 60 / 0.2)` | `to-[var(--color-due-soon-soft)]` | End of the “This week” KPI top gradient |

---

## 3. Status colors

Status is always shown with a text label. Never rely on color alone.

| Status | Light foreground | Light background | Dark foreground | Dark background |
|---|---|---|---|---|
| `applied` | `#5B4A78` | `#E6DDFB` | `#C4B5FD` | `#2A1F45` |
| `in-process` | `#B45309` | `#FEF3C7` | `#FBBF24` | `#3A2A0E` |
| `offer` | `#166534` | `#DCFCE7` | `#6EE7B7` | `#123A2B` |
| `rejected` | `#991B1B` | `#FEE2E2` | `#FCA5A5` | `#3A1B22` |

### Where status colors are used

| Component | Light | Dark |
|---|---|---|
| `StatusBadge` | background/foreground pairs above | background/foreground pairs above |
| Dashboard donut | `getStatusColorVar()` uses status foreground | same, dark values |
| Dashboard legend dots | status foreground | status foreground |
| Recent applications status text | status foreground | status foreground |
| Application cards | `StatusBadge` | `StatusBadge` |
| Application detail | `StatusBadge` | `StatusBadge` |
| Reply-derived status | `StatusBadge` | `StatusBadge` |

`StatusBadge` classes:

```txt
applied:    bg-[var(--color-status-applied-bg)]    text-[var(--color-status-applied-fg)]
in-process: bg-[var(--color-status-in-process-bg)] text-[var(--color-status-in-process-fg)]
offer:      bg-[var(--color-status-offer-bg)]      text-[var(--color-status-offer-fg)]
rejected:   bg-[var(--color-status-rejected-bg)]   text-[var(--color-status-rejected-fg)]
```

`DueChip` states:

| State | Light | Dark |
|---|---|---|
| Missed | `bg-danger-bg` + `text-danger` + `border-danger/25` | `#3A1520` + `#F87171` + red border |
| Today / next 7 days | `bg-primary` + `text-on-primary` | `#8B5CF6` + `#FFFFFF` |
| Later than 7 days | `bg-surface` + `text-ink-soft` + `border-rule` | `#111113` + `#A1A1AA` + `#27272A` |

`ReplyTypeBadge`:

```txt
bg-sunken text-ink border-rule/60
Dark: #080808 background, #F5F5F5 text, #27272A border at 60%
```

---

## 4. Charts and data visualization

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--chart-1` | `#6D28D9` | `#8B5CF6` | Applied / primary series |
| `--chart-2` | `#B45309` | `#FBBF24` | In-process / secondary series |
| `--chart-3` | `#166534` | `#34D399` | Offer / success series |
| `--chart-4` | `#991B1B` | `#F87171` | Rejected / danger series |
| `--chart-5` | `#5B4A78` | `#A1A1AA` | Neutral series |

Dashboard donut:

- Conic gradient built from status foreground colors:
  - applied `#C4B5FD`
  - in-process `#FBBF24`
  - offer `#6EE7B7`
  - rejected `#FCA5A5`
- Donut center: `bg-surface` (`#111113` dark)
- Total number: `text-ink`
- Legend labels: `text-ink-soft`
- Legend counts: `text-ink`

Replies by type:

- Card: `bg-surface`, `border-rule/80`
- Track: `bg-sunken` (`#080808`)
- Fill: `bg-primary/80` (`#8B5CF6` at 80%)
- Labels: `text-ink-soft`
- Counts: `text-ink`

Where you applied:

- Card: `bg-surface`, `border-rule`
- Track: `bg-sunken`
- Fill: `bg-primary/70` (`#8B5CF6` at 70%)
- Table header: `text-ink-soft`
- Row hover: `bg-sunken/40`
- Links: `text-ink`

---

## 5. Glows, shadows, overlays

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--glow-rgb` | `109 40 217` | `139 92 246` | Spotlight/glow color channels |
| `--glow-alpha-page` | `0.08` | `0.12` | Page cursor glow |
| `--glow-alpha-card` | `0.10` | `0.12` | Card spotlight |
| `--hero-glow-alpha` | `0.14` | `0.18` | Landing hero glow |
| `--shadow-lift` | `0 10px 24px rgb(30 18 51 / 0.12)` | `0 10px 24px rgb(0 0 0 / 0.65)` | Cards, buttons, dialogs, assistant launcher |
| `--shadow-overlay` | `0 12px 32px rgb(0 0 0 / 0.18)` | same concept | Menus/dialogs |
| `--backdrop` / `--backdrop-auth` | `rgb(0 0 0 / 0.10)` | `rgb(0 0 0 / 0.35)` | Dialog backdrops |

Landing shell overrides:

```txt
--glow-rgb: 139 92 246
--glow-alpha-page: 0.16
--glow-alpha-card: 0.12
--shadow-lift: 0 30px 80px rgb(0 0 0 / 0.6)
```

Auth dialog overrides:

```txt
--shadow-dialog-auth: 0 24px 64px rgb(0 0 0 / 0.7)  (dark)
--auth-glow: 139 92 246
```

---

## 6. Auth tokens

These tokens are used by the standalone auth pages and the legacy auth dialog.

| Token | Light | Dark | Used for |
|---|---|---|---|
| `--auth-bg` | `#120C20` | `#080808` | Auth dialog background |
| `--auth-field` | `#1B132C` | `#121212` | Auth input background |
| `--auth-border` | `#34254F` | `#2E2E2E` | Auth dialog/input border |
| `--auth-border-hover` | `#4B3570` | `#4A4A4A` | Auth border on hover |
| `--auth-ink` | `#F4F0FA` | `#F5F5F5` | Auth primary text |
| `--auth-ink-soft` | `#A99BC4` | `#A1A1AA` | Auth secondary text |
| `--auth-primary` | `#7C3AED` | `#8B5CF6` | Auth button/focus |
| `--auth-primary-hover` | `#8B5CF6` | `#A78BFA` | Auth button hover |
| `--auth-on-primary` | `#FFFFFF` | `#FFFFFF` | Text on auth primary |
| `--auth-glow` | `139 92 246` | `139 92 246` | Auth focus glow |

Auth dialog scoping also maps:

```txt
--color-surface -> auth-field
--color-sunken  -> auth-field
--color-paper   -> auth-bg
--color-rule    -> auth-border
--color-ink     -> auth-ink
--color-ink-soft-> auth-ink-soft
--color-primary -> auth-primary
--color-on-primary -> auth-on-primary
```

---

## 7. Landing page colors

The landing page is always dark. It uses `.landing-shell` tokens on a black stage.

| Element | Color |
|---|---|
| Page | `--color-paper` = `#050505` |
| Navbar | `bg-paper/…` with `border-rule`; floating capsule uses `bg-paper` + `shadow-lift` |
| Hero headline | `text-ink` (`#F5F5F5`) |
| Hero accent word (“One place”) | Gradient: `var(--color-ink)` → `var(--color-accent-2)` → `var(--color-primary)` |
| Hero body | `text-ink-soft` (`#A1A1AA`) |
| Hero primary CTA | `MovingBorderButton`: inner `bg-surface/90`, `text-ink`, `border-rule`; moving beam uses `--color-primary` + `--color-accent-2` |
| Secondary CTA | StashUI outline: `border-rule`, `bg-ink/[0.03]`, `text-ink` |
| Grid | `interactive-grid-pattern`: `stroke-rule/40`, hover `fill-ink/10`; radial mask |
| Glow | Violet radial: `rgb(139 92 246 / 0.32)` |
| Product shot frame | `bg-surface`, `border-rule`, `shadow-lift` |
| Feature bento cards | `bg-surface`, `border-rule`; titles `text-ink`; copy `text-ink-soft` |
| FAQ / footer | `bg-paper` / `bg-surface`, `text-ink` / `text-ink-soft`, borders `border-rule` |

Landing product captures live in:

```txt
frontend/public/landing/*.webp
```

The hero capture is refreshed with the current black + color dashboard.

---

## 8. Page-by-page / component map

### 8.1 Global app shell

| Element | Classes / colors |
|---|---|
| App background | `bg-paper` (`#050505` dark) |
| Body text | `text-ink` (`#F5F5F5` dark) |
| Fixed grid | `interactive-grid-pattern`, `stroke-rule/40`, hover `fill-ink/10`; hidden in light mode |
| Sidebar | `bg-paper`, `border-rule`; wordmark mark `bg-primary text-on-primary` |
| Sidebar active row | `border-l-2 border-primary bg-surface/70`; icon `text-primary`; label `text-ink` |
| Sidebar inactive row | icon `text-ink-soft`; label `text-ink-soft` |
| Sidebar Add application | StashUI outline: `bg-surface`, `border-rule`, `text-ink` |
| Ask Applied | `text-ink-soft` with assistant mark `bg-primary-soft text-primary` |
| Theme switch | `text-ink-soft` / `text-ink` |
| Profile avatar | `bg-primary-soft text-primary` |
| Top bar (mobile) | `bg-paper`, `border-b border-rule`; active nav `text-ink`, inactive `text-ink-soft` |
| Active nav underline | `bg-primary` |
| Bottom navigation | `bg-surface`, `border-rule`; active highlight `bg-primary-soft`; active label `text-ink`; inactive `text-ink-soft` |
| Skip link | `bg-ink text-paper` |

### 8.2 Dashboard

| Element | Light | Dark |
|---|---|---|
| Page | `bg-paper` | `#050505` |
| Greeting | `text-ink` | `#F5F5F5` |
| Subtitle | `text-ink-soft` | `#A1A1AA` |
| KPI card | `bg-surface`, `border-rule/80`, radius 16px | `#111113`, `#27272A` at 80% |
| KPI label | `text-ink` | `#F5F5F5` |
| KPI subline | `text-ink-soft` | `#A1A1AA` |
| Card spotlight | StashUI `SpotlightCard`, violet spotlight | `color-mix(primary 14%)` |

KPI accents:

| KPI | Top rule gradient | Number color when > 0 |
|---|---|---|
| Applied | `from-primary to-primary/20` | `text-primary` (`#8B5CF6`) |
| Got a reply | `from-accent-2 to …/20` | `text-accent-2` (`#E879F9`) |
| Missed | `from-danger to-danger/20` | `text-danger` (`#F87171`) |
| This week | `from-[var(--color-due-soon)] to-[var(--color-due-soon-soft)]` | `#FB923C` |
| Offers | `from-status-offer-fg to …/20` | `text-status-offer-fg` (`#6EE7B7`) |

When a KPI is 0, its number is `text-ink` (not colored).

| Dashboard panel | Colors |
|---|---|
| Deadline ruler card | `bg-surface`, `border-rule` |
| Ruler selected day | `bg-primary border-primary text-on-primary` |
| Ruler today (not selected) | `bg-primary-soft/50 border-primary text-primary` |
| Ruler normal day | `bg-paper border-rule/70 text-ink`; hover `bg-sunken` |
| Ruler deadline dot | `bg-primary`; selected dot `bg-on-primary` |
| Status card | `bg-surface`, `border-rule/80` |
| Status donut | status foreground colors; center `bg-surface` |
| Replies card | `bg-surface`, `border-rule/80`; fill `bg-primary/80`, track `bg-sunken` |
| Needs attention card | `bg-surface`, `border-rule/80`; “View all” `text-primary`; missed `text-danger`; this week `text-primary` |
| Where you applied | `bg-surface`, `border-rule`; fill `bg-primary/70`, track `bg-sunken` |
| Recent applications | `bg-surface`, `border-rule/80`; row hover `bg-sunken/40`; status text uses status token |
| Empty copy | `text-ink-soft` |

### 8.3 Applications page

| Element | Colors |
|---|---|
| Page | `bg-paper` |
| Header title | `text-ink` |
| Download for Google Sheets | StashUI secondary: `bg-surface`, `border-rule`, `text-ink` |
| Filter bar | `bg-surface`, `border-rule`; sticky shadow `shadow-lift` |
| Search input | `bg-sunken`, `border-rule`, `text-ink`, placeholder `text-placeholder`; focus border `primary` |
| Clear filters | `border-rule` when disabled; active `border-primary text-ink` |
| Selects | `bg-sunken`, `border-rule`, `text-ink` |
| Active filter chips | `bg-primary-soft`, `text-ink`, border `rule` |
| Application card | `bg-surface`, `border-rule`, `surface-card`; plain hover border; radius 12px |
| Company | `text-ink` |
| Role | `text-ink-soft` |
| Meta (platform, pay, duration, date) | `text-ink-soft`; separators `text-rule` |
| Skills chips | `bg-sunken`, `text-ink-soft`, border `rule` |
| Status badge | status bg/fg |
| Reply type | `bg-sunken`, `text-ink`, border `rule/60` |
| Due chip | primary / danger / neutral as described |
| Mark as done | `bg-surface`, `border-rule`, `text-ink`, hover `bg-sunken` |
| Card hover | border/ink hover only; no spotlight |

### 8.4 Add / edit application

| Element | Colors |
|---|---|
| Page | `bg-paper` |
| Form card | `bg-surface`, `border-rule`, radius 12px |
| Section headings | `text-ink` |
| Labels | `text-ink`; required `*` `text-danger` |
| Inputs / textarea / select | `bg-sunken`, `border-rule`, `text-ink`, placeholder `text-placeholder` |
| Input focus | `border-primary`, `ring-primary/25` |
| Counter | `text-ink-soft`; over limit `text-danger` |
| Hint | `text-ink-soft` |
| Error | `text-danger` |
| Segmented control track | `bg-sunken`, `border-rule/50` |
| Segmented selected | `bg-surface`, `text-ink`, border `rule` |
| Segmented unselected | `text-ink-soft`, hover `text-ink`, hover `bg-surface/50` |
| Primary submit | `bg-primary`, `text-on-primary` |
| Secondary/cancel | StashUI outline `bg-surface`, `border-rule`, `text-ink` |

### 8.5 Application detail / replies

| Element | Colors |
|---|---|
| Detail cards | `bg-surface`, `border-rule` |
| Detail labels | `text-ink-soft` |
| Detail values | `text-ink` |
| Links | `text-ink` with primary hover/underline |
| Job link | `text-ink`, underline |
| Status badge | status tokens |
| Reply card | `bg-surface`, `border-rule` |
| Reply type | `bg-sunken text-ink border-rule/60` |
| Received text | `text-ink-soft` |
| Due chip | primary/danger/neutral |
| Completed reply | `bg-sunken/40`, `text-ink-soft`; due replaced with neutral “Done” |
| Timeline line | `bg-rule` |
| Timeline dot | `bg-primary` (or status) |
| Delete action | `text-danger`, hover `bg-danger-bg` |
| Edit action | `text-ink-soft`, hover `text-ink`, hover `bg-sunken` |

### 8.6 Jobs page

| Element | Colors |
|---|---|
| Page | `bg-paper` |
| Job card | `bg-surface`, `border-rule`, radius 12px; hover border `ink/20` |
| Title | `text-ink` |
| Company | `text-ink`; location `text-ink-soft` |
| Remote chip | `bg-sunken text-ink-soft border-rule/50` |
| Meta/pay | `text-ink-soft`; pay value `text-ink` |
| Separators | `text-rule` |
| Match ring track | `stroke-rule` |
| Match ring progress | `stroke-ink` |
| Match percentage | `text-ink` |
| Match reason/snippet | `text-ink-soft` |
| Footer border | `border-rule` |
| Tracked icon | `text-primary` |
| View application link | `text-primary` |
| Apply button | StashUI primary `bg-primary text-on-primary` |
| Track button | StashUI secondary `bg-surface border-rule text-ink` |

### 8.7 Resumes page

| Element | Colors |
|---|---|
| Page | `bg-paper` |
| Resume card | `bg-surface`, `border-rule`; default `border-rule/90 shadow-lift` |
| Title | `text-ink` |
| Default badge | `bg-sunken text-ink border-rule/80` |
| Meta | `text-ink-soft`; separators `text-rule` |
| Action icons | `text-ink-soft`, hover `text-ink`, hover `bg-sunken` |
| Skills | `bg-sunken text-ink-soft` |
| Upload dropzone | `bg-sunken/60`, `border-rule/80`; hover/focus primary |
| Empty copy | `text-ink-soft` |
| Primary upload | `bg-primary text-on-primary` |

### 8.8 Assistant

| Element | Colors |
|---|---|
| Launcher | StashUI primary: `bg-primary`, `text-on-primary`, `shadow-lift`, ring `primary-tint/30` |
| Panel | `bg-surface`, `border-rule` |
| Header mark | `bg-primary`, `text-on-primary`, border `primary-tint/40` |
| Header title | `text-ink` |
| Conversation background | `bg-paper/40` |
| User bubble | `bg-primary`, `text-primary-foreground` (`#FFFFFF`) |
| Assistant bubble | `bg-sunken` (`#080808`), `text-ink` |
| Error bubble | `bg-danger/20`, `text-danger` |
| Action card | `bg-surface`, `border-rule`; icon `bg-primary-soft text-primary` |
| Quick question list | `bg-surface`, `border-rule`; text `text-ink`; hover `bg-primary-soft/35` |
| Composer | `bg-surface`, `border-rule`; input text `text-ink`; send button `bg-primary text-on-primary` |
| Typing row | `bg-sunken/70`, `text-ink-soft` |

### 8.9 Login / register pages

| Element | Colors |
|---|---|
| Page | `bg-paper` = `#050505` |
| Left form panel | `#050505` + violet radial glow `color-mix(primary 16%)` |
| Left panel headings | `text-ink` |
| Left panel body | `text-ink-soft` |
| Inputs | `bg-sunken`, `border-rule`, `text-ink`, placeholder `text-placeholder` |
| Primary Sign in | `bg-primary text-on-primary` (violet) |
| Auth dialog | auth tokens above |
| Right branded panel | Multi-color gradient: violet 75%, rose 55%, amber 35%, mint 18% over `#080808` (`var(--color-sunken)`) |
| Right panel text | `text-ink` / `text-ink` opacity variants |
| Dots | `color-mix(ink 22%)` |
| Back link | `text-ink-soft`, hover `text-ink` |

### 8.10 Not found / styleguide

| Element | Colors |
|---|---|
| Page | `bg-paper` |
| Heading | `text-ink` |
| Body | `text-ink-soft` |
| Primary action | `bg-primary text-on-primary` |
| Styleguide swatches | Use the token names/values from this file |

---

## 9. Buttons and controls

All buttons use the StashUI button primitive (`Button` → `stash-button`). The landing primary CTAs use the StashUI `MovingBorderButton`.

| Variant | Light | Dark |
|---|---|---|
| Primary | `bg-primary #6D28D9`, text `#FFFFFF`, hover `#5B21B6` | `bg-primary #8B5CF6`, text `#FFFFFF`, hover `#A78BFA` |
| Secondary / outline | `bg-surface`, border `rule`, text `ink` | `bg-surface #111113`, border `#27272A`, text `#F5F5F5` |
| Ghost | transparent, text `ink-soft`, hover `bg-sunken` | text `#A1A1AA`, hover `#080808` |
| Danger | `bg-danger`, text white | `bg-danger #F87171`, text white |
| Moving border | Violet/fuchsia beam, inner `bg-surface/90`, text `ink` | Same; beam `#8B5CF6` + `#E879F9` |

Moving border button details:

```txt
Outer: transparent, padding 1px, radius 12px / 9999px
Beam: conic-gradient(transparent, var(--color-primary), var(--color-accent-2))
Inner: bg-surface/90, border-rule, text-ink, backdrop blur
```

Inputs:

```txt
bg-sunken
border-rule
text-ink
placeholder:text-placeholder
focus:border-primary
focus-visible:ring-primary/25
```

Select (native):

```txt
bg-sunken border-rule text-ink
focus:border-primary
```

---

## 10. StashUI visual effects

### Background grid

`interactive-grid-pattern`:

- SVG grid, absolute inset, token lines
- stroke: `border-rule` at 40%
- hovered cell: `fill-ink` at 10%
- app: fixed behind content, hidden in light mode
- landing/auth: behind hero/form with radial mask

### Card spotlight

`SpotlightCard-TS-TW`:

- Used only on Dashboard KPI cards and landing feature bento cards.
- Wrapper: caller supplies `bg-surface`, `border-rule`, radius, padding
- Overlay: `radial-gradient` at pointer/focus position
- Color: `color-mix(in srgb, var(--color-primary) 14%, transparent)`
- Opacity: 0.6 while hovered/focused, fades out
- Reduced motion: transition removed
- Application, Job, Resume and dashboard panel cards are plain `bg-surface` with `surface-card` (dark top edge) and `hover:border-ink/20`.

### Moving border button

`MovingBorderButton`:

- Beam: violet → fuchsia
- Inner surface: graphite `bg-surface/90`
- Text: `text-ink`
- Used on landing hero and desktop navbar “Start tracking”

---

## 11. Rules for generating new UI

1. **Dark mode starts from `bg-paper` = `#050505`.** Do not use a light page background in dark mode.
2. **Cards use `bg-surface` = `#111113` with `border-rule` = `#27272A`; add `surface-card` for the dark top edge.**
3. **Primary text is `text-ink`; secondary text is `text-ink-soft`.**
4. **Inputs use `bg-sunken` + `border-rule`; focus uses `border-primary`.**
5. **Primary actions use `bg-primary text-on-primary`.** Dark primary is violet `#8B5CF6`, not white.
6. **Status is never color-only.** Always include a text label.
7. **KPI colors are intentional:**
   - Applied → violet
   - Got a reply → fuchsia
   - Missed → red
   - This week → orange
   - Offers → mint
8. **Use `text-danger` for missed/destructive, not generic red hex.**
9. **Use `text-primary` for links/active navigation, not arbitrary blue.**
10. **Use `--shadow-lift` / `--shadow-overlay`, not raw shadow values.**
11. **Use `SpotlightCard` only for Dashboard KPI cards and landing feature bento cards. Use `MovingBorderButton` for primary landing CTAs.**
12. **Keep light mode orchid/violet.** Dark token changes belong under `[data-theme="dark"]` only.
13. **Never remove focus rings.** Focus outline is `2px solid var(--color-primary)`, offset 2px.

---

## 12. Source of truth

| What | File |
|---|---|
| Theme tokens and component CSS | `frontend/src/styles/index.css` |
| Design rules and layout | `frontend/DESIGN.md` |
| Buttons | `frontend/src/components/ui/Button.jsx`, `stash-button.jsx` |
| Inputs | `frontend/src/components/ui/Input.jsx`, `stash-input.jsx` |
| Textareas | `frontend/src/components/ui/Textarea.jsx`, `stash-textarea.jsx` |
| Select | `frontend/src/components/ui/Select.jsx` |
| Status badge | `frontend/src/components/ui/StatusBadge.jsx` |
| Due chip | `frontend/src/components/ui/DueChip.jsx` |
| Reply type badge | `frontend/src/components/ui/ReplyTypeBadge.jsx` |
| Grid background | `frontend/src/components/ui/interactive-grid-pattern.jsx` |
| Card spotlight | `frontend/src/components/ui/SpotlightCard-TS-TW.jsx` |
| Moving border CTA | `frontend/src/components/ui/MovingBorder.jsx` |
| Landing colors | `frontend/src/styles/index.css` (`.landing-shell`, `.landing-accent`, `.landing-glow`) |
| Auth colors | `frontend/src/styles/index.css` (`.auth-page`, `.auth-form-panel`, `.auth-panel`, `.auth-dialog`) |

If a token changes in `frontend/src/styles/index.css`, update this file at the same time.
