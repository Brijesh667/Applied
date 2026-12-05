# Applied Color System

Canonical color reference for the Applied frontend. Read this with `DESIGN.md` and `src/styles/index.css`.

## Theme model

| Theme | Scope | Look |
|---|---|---|
| Light | `:root` / `data-theme="light"` | Orchid/violet companion |
| Dark | `[data-theme="dark"]` | True black page, graphite surfaces, violet + fuchsia accents, amber/mint/rose status colors |
| Landing / Auth | `.landing-shell` / `data-theme="dark"` | Always dark black stage |

Rules:

- Dark mode is **black with color accents**, not monochrome.
- Violet is the single brand accent.
- Fuchsia `accent-2` is the secondary highlight.
- Amber = in-process, mint = offer, rose = rejected/danger.
- Never hardcode hex inside components; use the tokens below.
- Status is always shown with a text label, never color alone.

## Core tokens

| Token | Light | Dark | Utilities | Use |
|---|---|---|---|---|
| `--color-paper` | `#EDE7F8` | `#050505` | `bg-paper` | Page background |
| `--color-surface` | `#F6F1FF` | `#111113` | `bg-surface` | Cards, panels, dialogs |
| `--color-sunken` | `#E1D8F2` | `#080808` | `bg-sunken` | Input wells, tracks, hover rows |
| `--color-rule` | `#CDBFE6` | `#27272A` | `border-rule` | Borders and dividers |
| `--color-ink` | `#1E1233` | `#F5F5F5` | `text-ink` | Primary text |
| `--color-ink-soft` | `#5B4A78` | `#A1A1AA` | `text-ink-soft` | Secondary text |
| `--color-placeholder` | `#7B6A99` | `#71717A` | `text-placeholder` | Placeholders |
| `--color-primary` | `#6D28D9` | `#8B5CF6` | `bg-primary`, `text-primary` | Brand, primary actions, active nav, focus |
| `--color-primary-hover` | `#5B21B6` | `#A78BFA` | `hover:bg-primary-hover` | Primary hover |
| `--color-on-primary` | `#FFFFFF` | `#FFFFFF` | `text-on-primary` | Text on primary |
| `--color-primary-soft` | `#E6DDFB` | `#211633` | `bg-primary-soft` | Soft violet backgrounds |
| `--color-primary-tint` | `#B79BEA` | `#4C2F7A` | `border-primary-tint` | Violet border tint |
| `--color-accent-2` | `#A21CAF` | `#E879F9` | `text-accent-2`, `bg-accent-2` | Fuchsia secondary highlight |
| `--color-danger` | `#B91C1C` | `#F87171` | `text-danger` | Missed/destructive/errors |
| `--color-danger-bg` | `#FBE4E4` | `#3A1520` | `bg-danger-bg` | Missed/error background |
| `--color-danger-tint` | `#E9A0A0` | `#7A2E3D` | `border-danger-tint` | Danger border |
| `--color-danger-hover` | `#991B1B` | `#FCA5A5` | `hover:bg-danger-hover` | Danger hover |

## Due-soon / KPI orange

| Token | Light | Dark | Use |
|---|---|---|---|
| `--color-due-soon` | `#EA580C` | `#FB923C` | “This week” KPI number and top rule |
| `--color-due-soon-soft` | `rgb(234 88 12 / 0.2)` | `rgb(251 146 60 / 0.2)` | End of the “This week” top gradient |

## Status palette

| Status | Light fg / bg | Dark fg / bg |
|---|---|---|
| applied | `#5B4A78` / `#E6DDFB` | `#C4B5FD` / `#2A1F45` |
| in-process | `#B45309` / `#FEF3C7` | `#FBBF24` / `#3A2A0E` |
| offer | `#166534` / `#DCFCE7` | `#6EE7B7` / `#123A2B` |
| rejected | `#991B1B` / `#FEE2E2` | `#FCA5A5` / `#3A1B22` |

Contrast:

- Dark in-process amber on `#3A2A0E`: **8.29:1**
- Light in-process brown on `#FEF3C7`: **4.51:1**
- Applied, offer and rejected pass AA in both themes.

`DueChip`:

| State | Light | Dark |
|---|---|---|
| Missed | `bg-danger-bg` + `text-danger` | `#3A1520` + `#F87171` |
| Today / next 7 days | `bg-primary` + `text-on-primary` | `#8B5CF6` + `#FFFFFF` |
| Later | `bg-surface` + `text-ink-soft` + `border-rule` | `#111113` + `#A1A1AA` + `#27272A` |

## Charts

| Token | Light | Dark | Use |
|---|---|---|---|
| `--chart-1` | `#6D28D9` | `#8B5CF6` | Applied / primary |
| `--chart-2` | `#B45309` | `#FBBF24` | In-process / amber |
| `--chart-3` | `#166534` | `#34D399` | Offer / mint |
| `--chart-4` | `#991B1B` | `#F87171` | Rejected / rose |
| `--chart-5` | `#5B4A78` | `#A1A1AA` | Neutral |

The status donut uses status foreground colors, not the chart tokens.

## KPI cards (Dashboard)

| KPI | Top rule gradient | Number when > 0 |
|---|---|---|
| Applied | `from-primary to-primary/20` | `text-primary` (`#8B5CF6`) |
| Got a reply | `from-accent-2 to-accent-2/20` | `text-accent-2` (`#E879F9`) |
| Missed | `from-danger to-danger/20` | `text-danger` (`#F87171`) |
| This week | `from-[var(--color-due-soon)] to-[var(--color-due-soon-soft)]` | `#FB923C` |
| Offers | `from-status-offer-fg to-status-offer-fg/20` | `text-status-offer-fg` (`#6EE7B7`) |

When the value is 0, the number is `text-ink`.

## Card surfaces

- All cards: `bg-surface border-rule`, no glow by default.
- Dark mode only: shared `surface-card` class adds `border-top-color: color-mix(in srgb, var(--color-ink) 10%, transparent)`.
- Application cards, Job cards and Resume cards: plain surface with hover `border-ink/20`.
- Dashboard panels: plain surface.
- `SpotlightCard` is used **only** on Dashboard KPI cards and landing feature bento cards.
- Spotlight color: `color-mix(in srgb, var(--color-primary) 14%, transparent)`.

## Gradients and effects

| Element | Value |
|---|---|
| Landing accent word | `linear-gradient(180deg, var(--color-ink), var(--color-accent-2) 45%, var(--color-primary))` |
| Moving-border beam | `conic-gradient(transparent, var(--color-primary), var(--color-accent-2))` |
| Landing hero glow | Violet `rgb(139 92 246 / 0.32)` |
| Auth form panel glow | `color-mix(in srgb, var(--color-primary) 16%, transparent)` |
| Auth branded panel | Violet 75%, rose 55%, amber 35%, mint 18% over `#080808` |
| App grid | `interactive-grid-pattern`, `stroke-rule/40`, hover `fill-ink/10` |

Glow policy:

- Violet glow allowed on landing hero, auth page and primary buttons.
- No ambient cursor glow on other pages.
- No spotlight on Application, Job, Resume or dashboard panel cards.

## Where color is used

- **Sidebar:** `bg-paper`, active row `border-primary bg-surface/70`, icon `text-primary`; inactive text `text-ink-soft`.
- **Top bar:** `bg-paper`, border-rule; active nav `text-ink`, inactive `text-ink-soft`, underline `bg-primary`.
- **Bottom nav:** `bg-surface`, border-rule, active highlight `bg-primary-soft`, active text `text-ink`.
- **Inputs:** `bg-sunken`, border-rule, text-ink, placeholder; focus `border-primary` + `ring-primary/25`.
- **Primary buttons:** `bg-primary text-on-primary`.
- **Secondary buttons:** `bg-surface border-rule text-ink`.
- **Assistant user bubble:** `bg-primary text-on-primary`.
- **Assistant response bubble:** `bg-sunken text-ink`.
- **Assistant action card:** `bg-surface border-rule`, icon `bg-primary-soft text-primary`.
- **Auth dialog:** auth tokens: `auth-bg`, `auth-field`, `auth-border`, `auth-primary`; violet glow.
- **Login/register:** black page, violet form glow, violet primary button, multi-color branded panel.

## Forbidden / removed

- No sky/blue status colors.
- No `#93C5FD`, `#60A5FA`, `#1D4ED8`, `#182B4D` or `#DCE7FB`.
- No `sky-*` or `blue-*` Tailwind classes.
- No `status-in-process-fg` for non-status UI. KPI “Got a reply” uses `accent-2`.
- No `useCardFx` tilt/glow; cards are flat except the KPI/landing spotlight.
- No `CursorGlow` page effect.

## Typography

- Signed-in app: **Schibsted Grotesk Variable** (body, UI, headings).
- Public landing: **Geist Variable** for display and body, matching the StashUI type system.
- Auth page: Geist headings over Schibsted body copy.
- Landing display tracking: `-0.04em`; landing section headings: `-0.03em`.

## Source files

- Tokens: `src/styles/index.css`
- Status badge: `src/components/ui/StatusBadge.jsx`
- Due chip: `src/components/ui/DueChip.jsx`
- KPI strip: `src/components/dashboard/OverviewStrip.jsx`
- Spotlight: `src/components/ui/SpotlightCard-TS-TW.jsx`
- Moving border: `src/components/ui/MovingBorder.jsx`
- Landing grid: `src/components/ui/interactive-grid-pattern.jsx`
