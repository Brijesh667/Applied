# Design System (frontend/DESIGN.md)

## Concept: violet and ink
Applied uses a deep violet "night" system. Near-black plum paper, soft amethyst surfaces, lavender-grey secondary text, and one saturated violet accent for brand, primary actions, focus and active navigation. Amber, sky and mint appear only as small status signals. The public landing is a darker cosmic stage with Fraunces display type. The signed-in app opens dark by default and offers a light orchid companion.

## Avoid (generic defaults to NOT use)
- Navy/indigo SaaS palettes, pure `#fff` page backgrounds, acid-green-on-black, glassmorphism, blurred colour blobs
- Identical rounded cards with the same soft grey shadow everywhere; gradient washes
- ALL-CAPS tracked-out eyebrow labels, "WORD — fragment" labels, monospace for small labels, arrows (`→`) appended to every button
- Highlighting a single word in a headline with an unrelated colour
- Numbered 01/02/03 markers unless the content is truly a sequence
- Fade-and-slide-up entrance on every section, hover lift/scale on panels (see owner-approved exceptions for application cards and buttons)
- Inter/Roboto/system font stack for the landing display

**Landing v7 exception:** the public landing is a fixed dark violet stage. It may use Fraunces display type, a soft violet radial glow, two blurred ribbon arcs, a translucent nav capsule, a tilted product screen and real product captures. The dashboard deliberately drops decorative icons and pill chips: numbers, text and colour rules carry the hierarchy.

## Color tokens
Define as CSS variables, light values on `:root` and dark values on `[data-theme="dark"]`. Expose them to Tailwind through `@theme` (e.g. `bg-paper`, `bg-surface`, `text-ink`, `text-ink-soft`, `border-rule`, `bg-primary`, `bg-primary-soft`, `border-primary-tint`).

| Token | Light (orchid) | Dark (violet night) | Use |
|---|---|---|---|
| `paper` | `#EDE7F8` | `#0B0716` | Page background |
| `surface` | `#F6F1FF` | `#151022` | Cards, panels, dialogs, inputs |
| `sunken` | `#E1D8F2` | `#0F0A1C` | Hover rows, input wells, skeletons |
| `rule` | `#CDBFE6` | `#2A2140` | All borders and dividers |
| `ink` | `#1E1233` | `#F4F0FA` | Primary text |
| `ink-soft` | `#5B4A78` | `#A99BC4` | Secondary muted text |
| `placeholder` | `#7B6A99` | `#8577A3` | Input placeholder |
| `primary` | `#6D28D9` | `#8B5CF6` | Brand, primary button, focus ring, active nav |
| `primary-hover` | `#5B21B6` | `#A78BFA` | Primary button hover |
| `on-primary` | `#FFFFFF` | `#FFFFFF` | Text on primary |
| `primary-soft` | `#E6DDFB` | `#241637` | Soft tinted backgrounds, selection bg |
| `primary-tint` | `#B79BEA` | `#4C2F7A` | Subtle accent borders |
| `danger` | `#B91C1C` | `#F87171` | Missed deadlines, delete, logout |
| `danger-bg` | `#FBE4E4` | `#3A1520` | Missed chip bg, error tint background |
| `danger-tint` | `#E9A0A0` | `#7A2E3D` | Subtle danger-tint border |
| `danger-hover` | `#991B1B` | `#FCA5A5` | Danger button hover background |
| `--glow-rgb` | `109 40 217` | `139 92 246` | Violet colour for glow/spotlight |
| `--glow-alpha-page` | `0.08` | `0.14` | Peak alpha of the page cursor glow |
| `--glow-alpha-card` | `0.10` | `0.15` | Peak alpha of in-card spotlight |
| `--shadow-lift` | `0 10px 24px rgb(30 18 51 / 0.12)` | `0 10px 24px rgb(0 0 0 / 0.5)` | Card/button hover shadow |
| `--backdrop` / `--backdrop-auth` | `rgb(0 0 0 / 0.10)` | `rgb(0 0 0 / 0.22)` | See-through backdrop for AuthDialog |
| `auth-bg` | `#120C20` | `#120C20` | Auth dialog background (violet in both themes) |
| `auth-field` | `#1B132C` | `#1B132C` | Auth input well background |
| `auth-border` | `#34254F` | `#34254F` | Auth dialog and input border |
| `auth-border-hover` | `#4B3570` | `#4B3570` | Auth dialog border on hover |
| `auth-ink` | `#F4F0FA` | `#F4F0FA` | Auth primary text, labels, title |
| `auth-ink-soft` | `#A99BC4` | `#A99BC4` | Auth subtitle, helper text, placeholder |
| `auth-primary` | `#8B5CF6` | `#8B5CF6` | Auth button background, focus border |
| `auth-on-primary` | `#FFFFFF` | `#FFFFFF` | Text on primary button |
| `auth-glow` | `139 92 246` | `139 92 246` | Auth glow RGB channels |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | same | Hover/lift transitions |
| `--dur-press` | `90ms` | `90ms` | Press down |
| `--dur-hover` | `180ms` | `180ms` | Hover transitions |

**Status colors** (text-only labels; no pill backgrounds on the dashboard):
| Status | Light fg / bg | Dark fg / bg |
|---|---|---|
| applied (lavender) | `#5B4A78` / `#E6DDFB` | `#C4B5FD` / `#2A1F45` |
| in-process (sky) | `#1D4ED8` / `#DCE7FB` | `#93C5FD` / `#182B4D` |
| offer (mint) | `#166534` / `#DCFCE7` | `#6EE7B7` / `#123A2B` |
| rejected (rose) | `#991B1B` / `#FEE2E2` | `#FCA5A5` / `#3A1B22` |

**Rules:** All text/background pairs meet WCAG AA (>= 4.5:1 text, >= 3:1 focus ring) in both themes. Never rely on colour alone: status is shown by text label. The dashboard avoids decorative icons and pill chips; status is plain text, the deadline is plain text, and the actions are StashUI buttons.

**Primary accent rule:** Violet appears for (a) the logo mark, (b) active navigation underline/sidebar block, (c) the selected ruler day, (d) focus outlines, (e) active filter borders/toggles, and (f) cursor glow and card spotlights. Amber, sky and mint are reserved for KPI/status signals.

## Typography
The app uses **Schibsted Grotesk** (variable, weights 400 to 800). The public landing headings use **Fraunces Variable** at weight 600 with a tight track; its body copy stays Schibsted. Use `font-variant-numeric: tabular-nums` on all numbers (stats, dates, pay, counters).
| Role | Size / line-height | Weight | Tracking |
|---|---|---|---|
| caption | 12 / 16 | 500 | 0 |
| small | 14 / 20 | 400 | 0 |
| body | 16 / 24 | 400 | 0 |
| lead | 18 / 26 | 400 | 0 |
| h3 | 22 / 28 | 700 | -0.01em |
| h2 | 28 / 34 | 700 | -0.015em |
| h1 | 36 / 42 | 800 | -0.02em |
| stat (big numbers) | 48 / 52 | 800 | -0.02em |
| landing display | clamp(2.9rem, 6.6vw, 5.6rem) / 0.94 | 600 Fraunces | -0.035em |
| landing section | clamp(2.1rem, 4vw, 3.5rem) / 1 | 600 Fraunces | -0.03em |
Sentence case everywhere (no uppercase text-transform). Prose line length max 65ch.

## Shape, spacing, elevation
- 4px spacing base. Content max-width 1120px; page padding 16px mobile, 24px tablet, 32px desktop.
- **Hierarchical radii**: cards/panels 12px, controls (inputs, buttons, selects) 8px, chips/badges full pill, dialogs 16px.
- **No shadows on resting cards.** Resting cards are flat: `surface` background + 1px `rule` border, radius 12px, padding 16px. Status is displayed strictly via `StatusBadge` (text label, no icons), never color alone.
- **Shared chip sizing & equal widths:** all chips share height 28px (`h-7`), full radius, `inline-flex items-center justify-center text-center whitespace-nowrap`, padding `px-2.5`, text-only (no icons). Fixed widths per chip family: ReplyTypeBadge `min-w-[104px]`, DueChip `min-w-[140px]` (shrinks on mobile with `min-w-0`), StatusBadge `min-w-[92px]`.
- **DueChip states:**
  - Missed (<0 days): `danger` text on `danger-bg` + 1px `border-danger/25`.
  - Today / This week (0..7 days): solid `primary` bg with `on-primary` text, no border.
  - Later (>7 days): `ink-soft` on `surface` with `rule` border.
- **Needs attention rows:**
  - **Desktop (md and up):** 4 columns in straight vertical lines: company + role (`minmax(0,1fr)`), type chip (`140px`), due chip (`140px`), and Mark as done button (`128px`). Both chips use equal 140px widths.
  - **Mobile (below md):** 2 lines:
    - Line 1: company name (bold, truncate) with role below it (muted, truncate), and "Done" button on the right (fixed width `72px`, never shrinks).
    - Line 2: `grid grid-cols-2 gap-2` with type chip (left) and due chip (right), both `w-full min-w-0`, same height (`h-7`), centered text, nowrap, equal width across every row.
    - In the **Missed** box, due chip omits the word "Missed" ("25 days ago", "yesterday", "2 days ago") via `dueText(date, { inMissedGroup: true })` / `inMissedGroup` prop since the group heading already states Missed. Elsewhere ("Cards", "Detail", "KPI"), "Missed N days ago" is retained. No overflow or clipped text down to 320px viewport.
- Equal-height cards on `/applications`: grid items stretch (`items-stretch`), wrappers `h-full`, card `flex flex-col h-full`, footer `mt-auto min-h-[76px]`, single reserved skills row (`h-[26px] mt-3`). In pending deadline state, footer uses 2 rows: Row 1 with `ReplyTypeBadge` (left) and `DueChip` (right, drops if too narrow), Row 2 with right-aligned `Mark as done` button (full-width under 260px container width). In no-deadline or no-reply states, single centered row inside the 76px min-height. All cards in a row have identical height and aligned footers.
- **Application detail page (`/applications/:id`):**
  - Compact header: BackLink on top, row with company name + inline `StatusBadge`, muted role below, and action buttons aligned right (desktop) or in a full-width row (mobile).
  - Details panel: 2-column facts grid (Platform | Applied on, Pay | Duration) with small muted labels above values, followed by full-width rows for Job link (host text), Skills, Description, and Notes. Any field without a value is hidden. Desktop sticky under `--topbar-h` when fitting inside viewport.
  - Reply cards: Row 1 = `ReplyTypeBadge` + "Received {date}" and edit/delete actions; Row 2 = single merged chip ("Due {date} · {relative}") and "Mark as done" checkbox (only if a deadline exists); Row 3 = notes below a 1px rule (no rule if no notes).
  - Detail page replies list: displays the 3 latest replies (newest first by receivedDate) with shared `ReplyCard`. Total count badge in header. If total replies > 3, displays a "Show all (N)" button below the list navigating to `/applications/:id/replies`.
  - All replies page (`/applications/:id/replies`): dedicated single-column reading page displaying all replies. Sorted by: pending (not completed) first with nearest deadline first, followed by pending without deadline (newest first), then completed replies (newest first). Back arrow explicitly navigates to `/applications/:id`.
  - Completed replies: visually muted (`bg-sunken/40`, `text-ink-soft` ensuring WCAG AA >= 4.5:1), due chip replaced with "Done" chip (text only, no icon), checkbox labeled "Mark as not done".
  - Timeline: vertical line and marker dots rendered only when 2 or more replies exist; single reply renders full width without line or dot. Empty state inside panel renders a single "Add reply" CTA without duplication in the panel header.
- **Dashboard (`/dashboard`):**
  - Header: H1 "Dashboard" only (subtitle removed).
  - Layout skeleton invariant: ALWAYS render the complete layout skeleton (all 5 KPI boxes and all cards), even when `total === 0`. Never replace the entire dashboard with a generic EmptyState.
  - Row 1: 5 separate compact KPI cards with 16px desktop gap, 12px mobile gap (2-column mobile grid with 5th box full-width, 5-column desktop row). Flat, 1px border, radius 12px, padding 16px, auto height (about 100-120px). Content order inside each card: 1. Label (15-16px semibold), 2. Detail line (12-13px muted), 3. Number (32-36px bold tabular figures). Tilt + glow on hover via `useCardFx`.
    - Applied: `total`, line `{noReply} no reply yet`
    - Got a reply: `replied`, line `of {total} applications`
    - Missed: `deadlines.overdue`, line `past deadline` (number in danger token when > 0, link -> `/applications?deadline=missed`)
    - This week: `deadlines.dueSoon`, line `deadlines in next 7 days` (primary-tint border on card when > 0, number in text-primary when > 0, link -> `/applications?deadline=week`)
    - Offers: `byStatus.offer`, line `{byStatus.rejected} rejected`
    - When any box has value 0: show `0` with `none yet`, plain text color (`text-ink`), no danger/primary accent.
  - Row 2 (about 2/3 and 1/3 desktop, single column mobile):
    - Left (2/3): "Needs attention" card: outer card with title + total count. Inside, two separate boxes with 12-16px gap (order: **This week** first, **Missed** second). Each inner box has its own 1px border, radius 10px, padding, and header with group count + "See more ({deadlines.dueSoon})" / "See all ({deadlines.overdue})" link on header right. This week box has subtle `primary-tint` border with header count in `text-primary`; Missed box has subtle `danger-tint` border with danger header count (`text-danger`). Glow only (no tilt) on outer card and inner boxes. Real totals from `deadlines.dueSoon` and `deadlines.overdue` are used for counts and overflow links; a group is hidden only if its count is 0. If both are empty, single message "Nothing needs attention" is shown. Rows inside keep the existing grid layout, limits (5 / 3), links and inline Mark as done action (optimistic, rollback, refills list from fresh stats on success). Entire row acts as a link to `/applications/:id/replies` without nested interactive elements. Footer link to `/applications?sort=deadline` with pending count ("View all {pending} pending deadlines").
    - Right (1/3): "Status" stacked bar with 4 status colors + legend rows (tilt + glow, empty state: "Appears after your first application."); "Replies" horizontal bars for `repliesByType` with `bg-primary/70` fill on `sunken` track (tilt + glow, empty state: "Appears after your first reply.").
  - Row 3 (about 1/3 and 2/3 desktop, single column mobile):
    - Left (1/3): "Where you applied" table with columns `Platform | Applied | Replied`, progress bar `bg-primary/70` on `sunken` track, all rows linked to `/applications?appliedFrom=...` (tilt + glow, empty state: "Appears after your first application.").
    - Right (2/3): "Recent applications" card showing latest 5 applications via `/api/applications?limit=5`, header link "View all" -> `/applications`, each row linking to `/applications/:id` with company name (bold), role (muted), and `StatusBadge` (shared fixed width 92px, tilt + glow; empty state "Start your first application." with "Add application" button -> `/applications/new`).
  - Mobile stacking order: KPI strip, Needs attention, Status, Replies, Where you applied, Recent applications. All grid cells include `min-w-0` to prevent right-edge overflow.
- **Jobs page & Match Meter (`/jobs`):**
  - Responsive 2-column desktop / 1-column mobile grid of `JobCard` components.
  - Resting cards are flat: `surface` bg, 1px `rule` border, radius 12px (`rounded-[12px]`), padding 20px (`p-5`).
  - Title clamped to 2 lines (`line-clamp-2`), rendered as raw JSX children (no `dangerouslySetInnerHTML`).
  - Company and location with "Remote" chip (`bg-primary-soft text-primary`) and platform pill (`bg-sunken text-ink-soft`).
  - Pay in `en-IN` format (`₹`) with `PAY_LABELS` ("per year", "per month"), supporting ranges (`payMin`–`payMax`) and single amounts.
  - Posted time formatted in calendar days ("Today", "Yesterday", "N days ago").
  - **Match meter pattern:**
    - Percentage text score (`tabular-nums font-semibold text-ink`).
    - Thin ink progress bar: `bg-sunken` track with `h-1.5`, filled with `bg-ink` (strictly no yellow highlighter).
    - Text tier with icon: `Sparkles` + "Strong match" ($\ge 75$), `CheckCircle2` + "Good match" ($\ge 50$), `MinusCircle` + "Weak match" ($< 50$). Status is never indicated by color alone.
    - Single-line `matchReason` truncated below meter.
  - Snippet clamped to 3 lines (`JOB_SNIPPET_COLLAPSED_LINES = 3`) with "Show more" / "Show less" toggle for long descriptions.
  - Isolated `ApplyButton` opening in new tab (`target="_blank" rel="noopener noreferrer"`) with protocol validation (`http://` or `https://` prefix required; hidden otherwise).
  - Search data retains per-resume results across session navigation via disabled `useQuery` (`staleTime: Infinity`) and `useMutation` without auto-fetching on mount or polling.
  - **Job Tracking & "Did you apply?" flow:**
    - Clicking Apply logs a pending apply record in `sessionStorage` (`applied_pending_apply`).
    - Tab-return detection hook (`usePendingApply`) activates when returning to the tab ($\ge 3$ seconds elapsed) and prompts the "Did you apply?" modal dialog.
    - Dialog: native `<dialog>` with focus trap, displaying job title and company with "Yes, track it" (primary with spinner) and "Not yet" (secondary).
    - Manual track option: each card includes an always-visible secondary "Track application" button opening the same dialog directly.
    - Tracked state: card replaces the secondary track button with an accessible "Tracked" indicator (Check icon + text) and a "View application" link.
    - Unlisted compensation: applications tracked from jobs without pay listings have `pay.amount = 0`, formatted and displayed across the application as "Not specified" via `formatPay`.

## Focus, motion, accessibility
- **Route transitions:** every PUSH/REPLACE navigation smooth-scrolls to the top and slides the new page in from 16px right with a 300ms fade. POP (browser back/forward) preserves the previous scroll position. Under `prefers-reduced-motion: reduce` the scroll is instant and the slide is disabled.
- Visible keyboard focus on every interactive element: `outline: 2px solid var(--color-primary)` with `outline-offset: 2px` in both themes. Never remove outlines without replacement.
- Motion tokens: `--ease: cubic-bezier(0.2, 0.7, 0.2, 1)`, `--ease-out: cubic-bezier(0.2, 0.7, 0.2, 1)`, durations `--dur-press: 90ms`, 120ms (micro), `--dur-hover: 180ms`, 200ms (state change), `--dur-ripple: 520ms`.
- **No ambient or scroll-triggered animation.** Allowed: motion that answers a user action (checkbox complete, dialog open/close, toast in/out, button loading, interaction motion exceptions below). "Mark as done" on dashboard fades the row over 180ms ease-out (instant under `prefers-reduced-motion: reduce`).
- Respect `prefers-reduced-motion: reduce` globally (disable transitions, transforms, ripple, and glow).
- Minimum touch target 40px on mobile. All inputs have visible labels. Support 375px width up to wide desktop.

## Interaction motion (owner-approved exceptions)
Deliberate exceptions to the static rules, approved by the product owner to make `/applications` and interactive controls feel alive and responsive while maintaining restraint and 60fps performance:
- **Shared card effect (`useCardFx` hook):** ONE shared hook for cursor effects across `/applications` and `/dashboard`:
  - **Tilt + cursor glow:** applied to `ApplicationCard` on `/applications` and to Dashboard 5 KPI cards, Status, Replies, Where you applied, and Recent applications:
    - **Tilt:** on pointer move, 3D tilt based on cursor position relative to card center. Max about 4 degrees on `rotateX`/`rotateY`, `perspective: 800px`, slight lift (`translateY(-2px)`). On leave, smoothly returns to flat resting position over 200ms ease-out.
    - **Glow:** a radial-gradient spotlight following the cursor inside the card (about 200px radius, low opacity, using `--glow-rgb` / `--glow-alpha-card`, working in both light and dark themes). Implemented via CSS variables `--mx` / `--my` set on pointermove and a `::before` overlay with `pointer-events: none` and `z-index: 0`. It sits behind text and card content (`relative z-10`), never obscuring them.
  - **Glow only (no tilt):** applied to Needs attention outer card and its two inner boxes (This week and Missed). Keeps interactive rows and buttons rock-solid while providing subtle dynamic lighting.
  - **Performance & a11y:** CSS variables updated inside `requestAnimationFrame` with zero React re-renders. Enabled only for `@media (hover: hover) and (pointer: fine)`. Disabled under `prefers-reduced-motion: reduce` (reverts to simple border-color change). `will-change: transform` added only while hovering so resting text stays crisp. Keyboard focus (`:focus-visible`) continues to show the standard focus ring without tilt. Rows and buttons inside cards remain 100% interactive.
- **Sticky FilterBar & Filters System:**
  - **Sticky position:** FilterBar sticks directly below TopBar using `position: sticky; top: var(--topbar-h); z-index: 30;` (`--topbar-h` is 56px on mobile, 64px on desktop).
  - Opaque `bg-surface` background token prevents scrolling cards from ever showing through.
  - A subtle bottom border and shadow (`border-b border-rule shadow-[0_4px_12px_rgb(0_0_0_/_0.06)]` / dark `shadow-[0_4px_16px_rgb(0_0_0_/_0.35)]`, top border removed, `rounded-b-[12px] rounded-t-none`) appears only once it is actually stuck, detected via an `IntersectionObserver` sentinel element.
  - **Desktop layout (`md` and up):**
    - Row 1: Search input (`flex-1`) + permanent "Clear filters" button on the right, matching search input height (`h-10`).
    - Row 2: 5 selects in an equal-width grid (`grid-cols-5 gap-3` with `min-w-0`), never wrapping to a second line at `md+`. First select default option label: "Any deadline" (not "Any"). Every select has a visually hidden `<label className="sr-only">` and accessible `aria-label`.
    - Row 3: Day row (when Deadline = This week) with "All days" and 7-day keyboard-navigable radiogroup pills. Active pill: `bg-primary text-on-primary border-primary`.
  - **Permanent Clear filters button:**
    - Always rendered in the same spot (no layout shift, `min-w-[150px]`, tabular numbers).
    - Disabled when no filter is active (search empty, deadline Any, day All days, status/platform/replies defaults). Sort is NOT counted as a filter.
    - Enabled when at least one filter is active; label displays count: "Clear filters (N)".
    - Click resets all filters and the day row in ONE URL update (single history entry), keeping custom sort if present, and moves focus to the search input.
    - Styling: secondary outline with `border-primary` and `text-ink` when active, subtle surface fill on hover. Hover lift `translateY(-1px)`, active `scale(0.98)` over 180ms ease-out (no transform under `prefers-reduced-motion`). Disabled state: `opacity-40 border-rule/50 text-ink-soft cursor-not-allowed`.
  - **Mobile layout (below `md`):**
    - Sticky bar contains: Search input (`flex-1`) + "Filters" button with active count badge in `bg-primary text-on-primary`.
    - "Filters" button opens a bottom sheet (`FilterSheet`) built on native `<dialog>` with focus trap, backdrop click close, Esc close, focus restored to Filters button on close, and body scroll locked while open.
    - Sheet contents: 5 selects stacked full width with visible labels; filter changes apply live to URL while sheet is open. Sheet footer contains Clear filters (matching disabled/count rules) and primary "Show results" CTA (`bg-primary text-on-primary`).
    - Active filters appear as removable chips in one horizontally scrollable row under the search bar (`overflow-x-auto scrollbar-none`, hidden when 0 active filters). Each chip has a text remove button ("×") with accessible `aria-label` (e.g. "Remove Missed filter").
    - Day row sits below chips when Deadline = This week, horizontally scrollable without page overflow down to 320px viewport, never colliding with `BottomNav`.
- **TopBar, Theme Toggle & User Menu:**
  - Sticky header (`h-14` mobile, `h-16` desktop) on `bg-paper border-b border-rule`. `--topbar-h` invariant (56px mobile, 64px desktop).
  - **Desktop 3-Zone Layout (`md` and up):** `grid grid-cols-[1fr_auto_1fr] items-center`.
    - Left (1fr): Logo (`justify-start`), wordmark only in `ink`, bold, tight letter-spacing. Stays a link to `/dashboard`.
    - Center (auto): Truly centered nav links Dashboard and Applications (`<nav aria-label="Main">`, gap 32px / `gap-8`, padding `px-3 py-2` for generous touch target, `ink-soft` inactive, active `ink` + semibold). 150ms color and weight transition with layout shift prevented via invisible bold copy reserving exact width.
    - Right (1fr): Actions (`justify-end`, gap 12px / `gap-3`): "Add application" button (`hidden md:inline-flex`), Theme toggle, Avatar.
  - **Mobile Layout (below `md`):** 2-zone layout (left: Logo, right: Theme toggle + Avatar). No center nav and no Add button in top bar.
  - **Active Sliding Indicator:** ONE 2px `primary` indicator line positioned at the bottom of the header under the active link, measured with refs (`transform: translateX`, `width`, 250ms ease-out). No layout jump on initial render. Recalculates on route change, window resize, and font loading. Inactive on `/applications/new` (opacity 0). Under `prefers-reduced-motion`, sliding is disabled (snaps instantly).
  - **Navigation Route-Change Feedback:** Thin 2px `primary` progress line along top edge of the header that animates left to right (350ms ease-out) and fades out on router location changes. Pure CSS keyframe, disabled under `prefers-reduced-motion`. `aria-hidden="true"`.
  - **Theme Toggle:** Icon-only `IconButton` placed directly left of the avatar on both mobile and desktop. Shows `Sun` in dark mode, `Moon` in light mode. Includes `aria-label` and `title` tooltip ("Switch to light theme" / "Switch to dark theme"). Same size as the avatar button (`w-9 h-9`).
  - **User Menu:** Opens from the avatar trigger. Features:
    - Header block: 40px avatar (`size="md"`), semibold name, muted truncated email.
    - Divider, followed by navigation links: "Dashboard" (`/dashboard`) and "Applications" (`/applications`), with min touch target 44px (`min-h-[44px]`).
    - Divider, followed by "Log out" action (`danger` text token, `min-h-[44px]`).
    - Mobile layout: full-width anchored under the top bar (max 320px). Keyboard focus trapped with Tab/Shift+Tab, Esc closes and returns focus to the avatar trigger, `role="menu"` semantics.
- **Mobile Bottom Navigation (`BottomNav`):**
  - Strictly hidden on desktop (`md:hidden`), fixed at bottom with `pb-[env(safe-area-inset-bottom)]`.
  - All three tabs (Dashboard, Add, Applications) use identical styling: icon above label, equal width (`flex-1`), min touch target >= 44px (`h-14`).
  - Inactive state: muted text/icon (`text-ink-soft`), transparent background.
  - Active state: ink-colored text/icon (`text-ink`), semibold label, subtle surface background (`bg-surface/90`), and a 2px top indicator line (`before:h-[2px] before:bg-primary`). Includes `aria-current="page"`. Active state never relies on color alone (line + font weight).
  - Route matching: exactly one active tab per route. Add is active strictly on `/applications/new`. Applications is active on `/applications` and child routes (`/applications/:id`, etc.) except `/applications/new`. Dashboard is active on `/dashboard`. Transition 150ms; reduced motion disables transforms.
- **Ambient glow on `/applications`:** page cursor glow (`CursorGlow`, `--glow-alpha-page`) fixed below content.
- **Button feedback:** press feedback (`scale(0.97)` over `--dur-press`) and click ripples (`currentColor` expanding circle, 16% opacity, 24% for primary, capped at 3 live ripples, removed on animation end) on interactive controls (`Button`, `IconButton`, `SegmentedControl`, `BottomNav`, `Menu`). Primary button: `bg-primary text-on-primary hover:bg-[var(--color-primary-hover)]`.

## Voice and copy
Plain verbs, sentence case, active voice, no filler, no exclamation marks, no emoji.
- Buttons say what happens: "Save application", "Add reply", "Mark as done", "Delete application". The same action keeps the same name in the toast ("Application saved").
- Errors say what happened and how to fix it, without apologizing: "Company name is required." / "Can't reach the server. Check your connection and try again."
- Empty states are invitations: "No applications yet. Add the first one to start your log."
- Labels: statuses "Applied", "In process", "Offer", "Rejected"; reply types "Assessment", "Assignment", "Interview", "Offer", "Rejection", "Other"; pay types "per year", "per month", "one-time".
- Due text: "Today", "Tomorrow", "In 3 days", "Missed 2 days ago", "Missed yesterday".
- Currency is INR: format with `Intl.NumberFormat("en-IN")` and a `CURRENCY = "₹"` constant. Dates: `12 Nov 2026` (`en-IN`, day numeric, month short, year numeric).

## Logo
Wordmark "Applied" in `ink`, bold, tight letter-spacing (`font-bold tracking-tight text-ink`). No dot, mark, swipe, or underline. Link to `/dashboard`.

## Public landing page (Landing v6, StashUI catalogue)

The public landing is a **fixed dark stage** that markets Applied. The signed-in app keeps its light orchid / violet night themes; the landing always renders the violet stage regardless of the stored theme. Tokens live on `.landing-shell`; the wrapper also carries `data-theme="dark"` so catalogue components using `dark:` utilities behave consistently.

### Direction
- Deep violet (`#090612`) stage, one electric violet accent (`#9B6CFF`), Fraunces display headings over Schibsted body copy.
- Oversized tight headlines (clamp 44–84px), 96–128px section padding, 1px rule borders, a soft radial glow and a fine 64px grid that fades out.
- Real product captures, never invented screenshots. Assets live in `public/landing/*.webp` and are cropped from `docs/screenshots`: the hero uses the dark dashboard; the bento uses applications, ruler, replies and details in small browser frames.
- **No decorative chips.** No eyebrow pills, badges, "Live preview" labels or small pill-shaped kickers anywhere. Section headings are plain H2s. Functional controls only (nav links, buttons, FAQ tabs, inputs).
- No fake testimonials, logos, ratings or user counts. Facts only.
- No stock photos, WebGL, blurred blobs or glassmorphism beyond the nav's translucent capsule.

### Sections (in order)
1. **`resizable-navbar`** — transparent full-width bar; after 32px it contracts into a floating 920px capsule with blur and a rule border. Logo, Features / Why a tracker / FAQ, Sign in, Start tracking. Mobile: logo + accessible toggle; panel closes on Escape, outside click and link; body scroll locks while open.
2. **`container-scroll-animation`** — hero. H1 "Every application. Every deadline. One place.", subcopy, primary "Start tracking" (auth register) and "Explore features" (anchor). The real dashboard capture starts tilted 14° and flattens over the first ~65% of the section. Browser chrome is three dots only; no address pill.
3. **`bento-grid`** — "One quiet workspace for the whole hunt." Four cards: applications list (wide), 14-day ruler, reply timeline, details panel. Each header is a light app capture in a small browser frame.
4. **`stats-section`** — "The spreadsheet was never the problem. / The scatter was." Four facts (1 list, 14 days, 6 boards, 0 spreadsheets), two paragraphs and a footnote. No pill.
5. **`faq-search`** — "Questions, answered." Two columns: title, intro, search and GitHub issues link; tab filters All/Tracking/Replies/Data over an accessible accordion (8 questions).
6. **`footer-bento`** — closing CTA card ("Start your first list tonight."), Elsewhere (GitHub, Report an issue), Product links and licence row. Primary/secondary auth buttons.
7. **`AuthDialog`** — unchanged; every auth CTA routes to `/?auth=register` or `/?auth=login`.

### Layout and behaviour
- Container max 1180px; page padding 16/24/32. Sections use `py-24 md:py-32`.
- Hero: section 70rem mobile / 78rem tablet / 88rem desktop so the tilted card is never clipped. Card `rotateX(14deg) → 0`, `scale(0.96 → 1)`; reduced motion renders it flat with no transforms.
- Motion allowed: navbar shrink, hero flatten, stats reveal (8px / 0.35s), FAQ accordion. All respect `prefers-reduced-motion`.
- No horizontal overflow from 320px to 1440px. `html:has(.landing-shell)` sets dark `color-scheme` and scrollbar.
- Every image has descriptive alt text. The hero capture is informative, not decorative.

### Auth rules
- The only auth entry points are "Sign in" (login dialog) and "Start tracking" / "Create a free account" (register dialog). Every one routes through `/?auth=...`, which keeps mode switching inside the dialog.

### Verification (v5)
- `npm run build` and `npm run lint` pass.
- axe-core: 0 WCAG 2.0/2.1 A/AA violations at 1440, 768 and 375.
- StashUI review: 0 findings in the new landing files.
- Full-page captures at 1440, 768 and 375 show no clipped card, blank section or horizontal overflow.

## App shell and sidebar (v7)
- Desktop uses a fixed 264px text-only rail. It carries the wordmark, Dashboard / Applications / Jobs / Resumes links, the **Ask Applied** assistant button, the primary **Add application** button, the text-only theme switch and the user profile.
- The rail is the only place for those actions: there is no top-right Add button or avatar on desktop. The profile opens its account menu upward from the bottom of the rail.
- On mobile the rail is hidden; the compact top bar keeps the wordmark, theme switch and profile, the bottom bar keeps the Add destination, and a floating **Ask Applied** button sits above the bottom bar.
- No promo card, decorative icon or SVG lives in the sidebar. The active route is a violet gradient block; inactive routes are quiet text.

## Applied Assistant (`/api/assistant`)
- **Entry points:** the sidebar **Ask Applied** button on desktop and a floating **Ask Applied** button above the mobile/tablet bottom bar. Both open a right-side `Sheet`; mobile gets a full-width drawer.
- **UI:** StashUI `bubble` for user/assistant messages and action results, `input-group` for the composer, `Empty` for the empty and not-configured states, and the existing app buttons. No separate chat page and no new visual language.
- **No chat history is sent to the model.** Every request contains only the current message plus a compact route/timezone hint. The server keeps a small session context: pending draft, last application id and the last 10 results, with a 30-minute expiry. `POST /api/assistant/reset` clears it.
- **Backend:** `POST /api/assistant/message`, `GET /api/assistant/status`, `POST /api/assistant/reset`. Google Gemini function calling through `@google/genai`; the tool loop is capped at 3 rounds and 8 calls per round.
- **Tools:** `save_application`, `find_applications`, `get_application`, `get_overview`, `get_resume_profile`, `update_application`, `add_reply`, `complete_reply`. Every tool is user-scoped, validated with Zod, and never accepts a user id from the model.
- **Auto-save rules:** `save_application` stages partial data and creates it as soon as company and role exist. Missing fields keep the draft for a follow-up. Duplicate company + role returns the existing application. Pay ranges use the lower bound and note the full range; APPLY BY dates go into notes; the default resume is attached; status defaults to `applied`.
- **After a write:** the server returns an `actions` array. The client invalidates applications, stats and the relevant detail query, and shows an action bubble with the company, role and **Open application** link.
- **Safety:** 20,000-character message cap, 64kb JSON limit, 30 messages per 10 minutes per user, no delete tool in the first pass, and no full resume text or credentials in any tool response.

## Authentication pages (`/login`, `/register`)
- Full-height split layout. Left: form on the espresso-violet stage, with a visible **← Back** link at the top left and the mobile wordmark at the top right. Right: a rounded gradient panel (violet → magenta → amber, CSS only) with the wordmark, the product promise and three plain-text benefits.
- Headings use Fraunces (`Welcome back` / `Create your account`) over Schibsted body copy.
- Forms reuse the same `LoginForm` / `RegisterForm` validation as the dialog. Email/password placeholders are explicit; password has a text Show/Hide control; no fake social login, reset-password or remember-me controls are shown because those flows are not built.
- The page always renders the dark violet stage (`data-theme="dark"`) regardless of the stored app theme. `/signin` and `/signup` redirect to the canonical pages.
- After login/registration the user goes to `state.from.pathname` when present, otherwise `/dashboard`. Authenticated visits to `/login` or `/register` redirect to the dashboard.
- The legacy `?auth=login` / `?auth=register` dialog stays available for 401 session-expiry prompts and old deep links; it is no longer the primary auth surface.

## Authentication Dialog (`AuthDialog`)
- **Dark Surface in Both Themes:**
  - Dialog is dark in BOTH themes so it never blends into the light or dark landing page (`auth-bg`: `#1B1610` light / `#120E09` dark).
  - Native controls inside use `color-scheme: dark`.
  - Autofill style overrides `:-webkit-autofill` with `auth-field` (`#251E16` light / `#0D1626` dark) background and `auth-ink` (`#F3E9D7`) text, preventing white/yellow browser default styling.
- **Scoped Token Remapping:**
  - Inside `.auth-dialog`, global CSS variables are mapped directly to auth tokens:
    - `--color-surface`: `var(--auth-field)`
    - `--color-sunken`: `var(--auth-field)`
    - `--color-paper`: `var(--auth-bg)`
    - `--color-rule`: `var(--auth-border)` (`#453A2B`)
    - `--color-ink`: `var(--auth-ink)` (`#F3E9D7`)
    - `--color-ink-soft`: `var(--auth-ink-soft)` (`#C0AF95`)
    - `--color-placeholder`: `var(--auth-ink-soft)`
    - `--color-primary`: `var(--auth-primary)` (`#E8B45C`)
    - `--color-primary-hover`: `var(--auth-primary-hover)` (`#F3C778`)
    - `--color-on-primary`: `var(--auth-on-primary)` (`#24180A`)
    - `--color-danger`: `#FF7A6B` (passes WCAG AA >= 4.5:1 on auth dark backgrounds)
    - `--color-danger-bg`: `#3A1C22` (dark subtle error container background)
- **Distinct Glow States & Elevation:**
  - **Rest:** 1px border `auth-border` (`#453A2B`), radius 16px, shadow `0 24px 64px rgb(0 0 0 / 0.35)`. No glow.
  - **Hover (pointer over dialog, `(hover: hover) and (pointer: fine)`):** border `auth-border-hover` (`#6C5A40`), glow `0 24px 64px rgb(0 0 0 / 0.35), 0 0 24px 2px rgb(var(--auth-glow) / 0.35)`. Transition `200ms ease-out`. Touch devices do not trigger hover glow.
  - **Typing / Focus-within (`:focus-within`, wins over hover):** border `auth-primary` (`#E8B45C`), glow `0 24px 64px rgb(0 0 0 / 0.35), 0 0 30px 4px rgb(var(--auth-glow) / 0.5)` with slow breathing pulse (`auth-dialog-pulse` 2s ease-in-out infinite, alpha 0.4 to 0.6, spread 2px to 6px animating box-shadow only).
  - **Focused input:** border `auth-primary` (`#E8B45C`) + ring `0 0 0 3px rgb(var(--auth-glow) / 0.25)`.
  - **Keyboard focus:** visible 2px focus ring (`outline: 2px solid var(--auth-primary)`) on button, close, and links.
  - **Glow clipping prevention:** `<dialog>` has `overflow: visible` so box-shadow spreads freely without clipping; inner wrapper has `max-h-[calc(100dvh-64px)] overflow-y-auto`.
  - **Reduced motion:** breathing pulse and transitions disabled; static glow retained.
- **See-through Backdrop:**
  - Nearly invisible layer using `--backdrop` / `--backdrop-auth`: `rgb(0 0 0 / 0.06)` (light) / `rgb(0 0 0 / 0.12)` (dark).
  - Landing page behind remains full color, sharp, and non-interactive (`inert`).
  - Esc closes, outside click closes, focus returns to opener, focus trapped, 0px layout shift via scrollbar compensation.

## Job Search Page: Design, Card Anatomy & Toolbar (Phase 3 Redesign)

Applied's Jobs page (`/jobs`) is an executive command center for matching jobs against resume profiles. It enforces absolute minimalism: **show only text the user needs to act**. No filler copy, no explanatory helper paragraphs, no counts that do not assist decisions.

### Card Anatomy (`JobCard`)
Flat resting surface (`bg-surface`, 1px `border-rule`, radius `12px`, padding `16px`), standard card spotlight effect on hover:
1. **Header Row:**
   - **Job Title:** Semibold `15px` (`leading-[20px]`, `text-ink`), line-clamped to 2 lines (`line-clamp-2`), occupies the left column.
   - **MatchRing (`MatchRing`):** Fixed `36px` circular progress indicator in the top right. Uses thin `ink` stroke with SVG `strokeDashoffset` representing the match percentage and tabular percentage number inside (`text-[10px] font-semibold tabular-nums text-ink`). Fully accessible via `aria-label="<score> percent match"`.
2. **Company & Location Line:** Single line below title, text `13px` `text-ink-soft`. Company name bolded/medium, middle dot, location, and an optional small neutral `Remote` chip when `job.remote === true`. Truncated with ellipsis.
3. **Meta Row:** Muted `12px` row separated by middle dots (`·`):
   - Formatted compensation (e.g., `₹ 24,00,000 / yr` or raw `salaryText` such as `$120,000 – $140,000 USD`) when available.
   - Employment type (e.g., `Full-time`, `Contract`, `Internship`) when known.
   - Calendar-day posted recency (e.g., `Today`, `Yesterday`, `3d ago`).
   - Source attribution link (e.g., `via Himalayas` or `via Remote OK`) opening source in external tab (`rel="noopener noreferrer"`).
4. **Match Reason:** One single truncated line of factual fit without labels (e.g., `Matches React, TypeScript, and component architecture.`).
5. **Snippet:** Plain-text job excerpt clamped to 3 lines (`line-clamp-3`, `text-[13px] leading-[18px] text-ink-soft`) without expansion toggles.
6. **Footer:**
   - **Primary Action:** "Apply" button (`variant="primary" size="sm"`) opening external URL securely in a new tab. Hidden if apply URL is invalid.
   - **Tracking Action:** "Track" secondary button (`variant="secondary" size="sm"`) creating an application in one click. Once tracked, switches to quiet "Tracked" status with checkmark icon and a "View" link navigating to the application detail.

### Collapsed Summary Bar
When a search has been executed or restored from the server:
- Slim single row (`px-4 py-2.5 rounded-[12px] bg-surface border border-rule`).
- Neutral summary chips array generated from active filters (e.g., `["Internship", "Fresher", "Full-Stack Developer", "Bengaluru", "Last 30 days"]`).
- Right-aligned actions: quiet "Edit" button (`variant="ghost" size="sm"`) to expand the form, and "Search again" refresh button.

### Result Filters Toolbar (`ResultFilters`)
- **Desktop (md and up):** Single clean toolbar row:
  1. Text search input (grows to fill available space, placeholder "Search title or company", clear button).
  2. Remote 3-way segmented control ("All", "Remote", "On-site").
  3. Pay listed toggle chip ("Pay listed").
  4. Sort select dropdown ("Best match", "Newest").
  5. Clear button: quiet text button ("Clear") visible only when filters are active.
- **Mobile (< md):** Compact row with text search, Sort select, "Filters" button with active badge, and Clear button. Opens a clean bottom-sheet dialog containing the same controls with a "Show jobs" button.

### Copy Rules & Minimalism
- **Sentence case** across all text; no uppercase text transforms.
- **Zero exclamation marks** and **zero emojis** in UI copy.
- No helper sentences explaining 24h caching, how scores work, or unlisted pay policies.
- No redundant counts at top or bottom ("Showing X of Y").
- Precondition states use a single short, direct line.

---

## Decisions and revisions (v4)

This section records what changed after the first design pass and supersedes anything above that conflicts with it.

### Deadline ruler is a dashboard surface, not a decorative preview
- `deadlines.next14` returns every pending reply from local midnight today through the next 14 days.
- `DeadlineRuler` renders 14 day buttons in a `radiogroup`, one dot per deadline, today outlined, selected day filled.
- The agenda under the strip lists the selected day's deadlines; rows link to `/applications/:id/replies`.
- Keyboard: Left/Right move a day, Home/End jump to the ends. Arrow-hint copy is desktop only.
- On mobile the strip scrolls horizontally; the page never overflows.
- Reference: StashUI `mini-calendar` (Kibo UI, q3) for the day-strip + agenda pattern. Rebuilt with native `Date`; no `date-fns`, Radix or shadcn dependency.

### Dashboard order
1. Five KPI cards.
2. Deadline ruler (2/3) + Status (1/3).
3. Needs attention (2/3) + Replies by type (1/3).
4. Where you applied (1/3) + Recent applications (2/3).

The ruler is the first card after the KPIs because it is the product's signature.

### One primary control style
- The app bar's "Add application" is the StashUI `Button` wrapper (primary violet, h-9).
- Empty-state, load-more, apply, upload and form actions all use `Button` variants. Dark slate/zinc buttons are removed.
- Secondary actions are surface + rule. Delete stays danger text on a secondary button.
- Apply is a primary anchor with the same sizing as a small button.
- This removes the previous mix of Aceternity/StashUI buttons that produced black pills next to blue ones; the app now renders every action through the catalogue primitive.

### Navigation is an underline, not a segmented pill
- The app `TopBar` uses text links with a 2px `primary` underline under the active item (`layoutId` slide).
- The public landing navbar is a separate marketing surface: plain text links inside the full-width bar that contracts into a floating capsule on scroll. It does not use the app's underline.

### Application card footer is one row
- Every state fills the row instead of reserving a 76px two-row block:
  - Pending: `ReplyTypeBadge` + `DueChip` + compact `Done` button (aria-label "Mark as done for {company}").
  - Reply, no deadline: badge + "Received {date}" + "Open".
  - No reply: "No reply yet" + "Add reply".
- Chip minimums in the footer are 84px / 104px so the row fits a 3-column card without wrapping.
- The "Mark as done" action keeps its full accessible name even though the visible label is "Done".

### Needs attention row widths
- Desktop grid: `minmax(0,1fr) 120px 120px 112px`, gap 12px. Roles are no longer truncated at common desktop widths.

### Landing page (v5)
- The v3/v4 landing sections are replaced wholesale by catalogue components: `resizable-navbar`, `container-scroll-animation`, `bento-grid`, `stats-section`, `faq-search` and `footer-bento`.
- The marketing page is always dark (`data-theme="dark"` + `.landing-shell` tokens) so it reads as a deliberate stage; the signed-in app keeps its own theme.
- The hero is a real dark dashboard capture, not a rebuilt preview. The card flattens on scroll and never clips: 70rem mobile / 78rem tablet / 88rem desktop.
- The bento uses four real light captures (applications, ruler, replies, details) inside minimal browser frames.
- The stats band replaces the old "why a tracker" rows; the FAQ is searchable and categorised; the footer carries the closing CTA.
- No decorative chips, eyebrow pills, badges or "Live preview" labels anywhere. Every remaining small label is a functional control or a column heading.
- Removed the old landing files, `landingSamples.js`, `useScrollReveal.js` and the unused `.hero-grid` / `.hero-radial-glow` / `.landing-h*` CSS.

### Empty states and guides
- `EmptyState` renders its `icon` in a soft primary well (it previously accepted the prop and dropped it).
- Resumes and Jobs add a three-card explanatory strip under the empty card so the page teaches the feature instead of ending in whitespace.
- Empty-state actions are secondary when the page header already carries a primary action.

### Tokens and cleanup
- Added `.scrollbar-none`, `.landing-grid`, `.landing-glow`, `.landing-shot`, `.landing-display`, `.landing-title` and `.landing-lede`.
- Added the shadcn bridge tokens in `.landing-shell` and `:root` so catalogue components inherit the product palette.
- Removed debug `console.log` and the unauthenticated health ping from `App.jsx` and `/api/health`.
- Removed the unused registry imports from all routes; `src/registry/` remains available but is not shipped.
- `docs/screenshots/` contains real captures of the running app.



