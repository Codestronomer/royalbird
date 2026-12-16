# 003 — Comics: catalogue and issue page choreography

- **Status**: DONE (R2: Approve)
- **Commit**: e62fae0
- **Severity**: MEDIUM
- **Category**: Missed opportunities / Cohesion
- **Owner**: agent C
- **Estimated scope**: `comics.css` + 5 small component edits

Read `plans/README.md` first (vocabulary, rules, contract, verification) and `docs/design/prototype-brief.md` §3. Then read every file you will edit, in full.

## Files you own

- `src/styles/rb/comics.css`
- `src/components/rb/comics/*.tsx`
- `src/app/(main)/comics/page.tsx`, `src/app/(main)/comics/[slug]/page.tsx`

Do not edit `cover.tsx`, `readGate.tsx`, `motion.css`, `base.css`, or anything outside the list.

## Problem

The catalogue and the issue page are the product: the place a visitor decides to read. Their below-the-fold structure (series spreads, the issue index, contents lists, first pages, "Also from") arrives fully formed and unmotivated. The issue page's top is the one place that must not move: that is the reader's destination, and plan 006 will give it its one arrival (the shared cover).

Current structure (grep each class first; if the markup differs, STOP and report):

- Catalogue: per series `.rb-cat-series` (flipped: `.rb-cat-series--flip`) containing `.rb-cat-spread` → `.rb-cat-verso` and `.rb-cat-recto` (a `.rb-wrap.rb-cols` with explicit column spans, not the `.rb-spread__*` helpers). The recto holds every issue cover. Rules between series: `.rb-cat-rule`. Then `.rb-cat-index`: an Oxford rule and a real `<table class="rb-index__table">` with `tbody > tr` rows.
- Issue page: `.rb-issue-spread` (cover + text), then an `.rb-oxford`, then `.rb-first-pages` (client island, thumbnails after a fetch), `.rb-in-series` (ContentsList), `.rb-also`.

## Target

### Timeline

| # | Element | Role | Kind | Motion | Timing |
|---|---|---|---|---|---|
| 1 | Catalogue header (kicker, h1, intro, counts) | Static | none | above the fold | — |
| 2 | Each series: `.rb-cat-verso` | Lead | Scrub | ≥900px `.rb-scrub-x` `--rb-scrub-x: -28px` (flip `+28px`); ≤899px `.rb-scrub-rise` 24px | entry 0 → 75% |
| 3 | Each series: `.rb-cat-recto` (all its covers move as one object) | Lead | Scrub | ≥900px `.rb-scrub-x` `--rb-scrub-x: 48px` (flip `-48px`); ≤899px `.rb-scrub-rise` 24px | entry 0 → 75% |
| 4 | Rules between series and the index's Oxford rule | Decoration | Reveal once | `data-reveal="rule"` | 700ms |
| 5 | Index heading block | Support | Reveal once | `data-reveal`, default tier | 560ms |
| 6 | Index table rows | Support | Reveal once | `data-reveal-stagger` on `<tbody>`, `data-reveal-size="s"` | shrinking table, ≤ 115ms total |
| 7 | Issue spread (cover + text), running head | Static | none | the destination; stays instant | — |
| 8 | "First pages" label | Support | Reveal once | `data-reveal="fade"` | 560ms |
| 9 | First-pages thumbnails | Support | Reveal once | `data-reveal-stagger` on `.rb-first-pages__list`, size `s` (they mount after a fetch; the contract picks up late nodes) | — |
| 10 | "In this series" contents rows | Support | Reveal once | `data-reveal-stagger` on the `<ol class="rb-contents">` in `in-this-series.tsx`, size `s` | — |
| 11 | "Also from Royal Bird" items | Support | Reveal once | `data-reveal-stagger`, default tier (few items, large) | — |

Relationships: within a series spread, verso and recto are *together* and converge (as in plan 002; use identical values so Home and Comics feel like one system). Nothing inside them animates separately. Rows in lists are *overlap* (stagger), non-uniform by the shared table.

### Exact values

Use the same scrub values and guard as plan 002 items 4–5 (copy the block, rename selectors to `.rb-cat-series`, `.rb-cat-verso`, `.rb-cat-recto`, `.rb-cat-series--flip`). Table rows:

- `tr` transforms are valid in every current engine, but verify in WebKit. If any engine renders rows wrongly (collapsed borders shifting, flicker), switch the rows to `data-reveal="fade"` (opacity only) and report.
- The mobile index layout uses explicit ARIA roles on stacked rows; make sure `role="row"` elements still carry the attribute.

### What does NOT move

- Everything above the fold on both pages.
- The issue spread, `ReadGate` / processing state, credits, specs, actions (the reader's decision surface; the sticky mobile read bar already has its own opacity fade).
- Contents-row hover (existing arrow shift stays), cover hover lift (existing).
- The index table's content once revealed; no re-trigger on scroll back.

## Repo conventions to follow

- Reveal attributes and variables: `plans/README.md` §5.
- Guard for scrub: `plans/README.md` §6.
- Exemplar of a client component that adds nothing for motion: `first-pages.tsx` (its thumbnails mount late; no extra code needed).

## Steps

1. Add `data-reveal*` attributes (items 4, 5, 6, 8–11) in the components named above and the two pages.
2. Add `rb-scrub-x` classes and variables (items 2, 3) and the mobile override in `comics.css`, inside the guard.
3. Check the flipped series (the second series on the catalogue) moves the opposite way.
4. Verify and tune.

## Boundaries

- No layout, copy or data changes. No new JavaScript, no new client components.
- Do not add motion to the issue spread. If you think it needs one, say so in the report instead.
- STOP and report on any markup mismatch.

## Verification

Follow `plans/README.md` §7 on `/comics`, `/comics/breach`, `/comics/breach-issue-2`, `/comics/swapped` at 390, 768, 1440, light and dark. Specific checks:

- Catalogue: sampling `.rb-cat-recto` while each series enters gives monotonic `tx` ±48 → 0; `overflowSweep` 0 at all widths; flipped series mirror.
- Index: rows `data-armed` before they enter; revealed in order; the table remains selectable and keyboard-reachable while hidden-offscreen (Tab order unchanged).
- Issue page: `scrollY = 0` shows no hidden element: assert every element in the first viewport has opacity 1 and `transform: none`, in all three engines. This is the "destination never animates" guarantee.
- First pages (mock the manifest as in the reader agent's technique: `page.route('**/api/comics/*/reader', …)` with image URLs from `~/content/plates`): thumbnails reveal in a stagger when they mount below the fold; no layout shift (check `CLS` via `PerformanceObserver`).
- Reduced motion, Firefox, WebKit, dark: as README §7.
- **Feel check**: record the catalogue scroll at 10% speed. The two covers of Breach should arrive as a pair, not one after the other. The index rows should read as a quick ripple, not a queue.
- **Done when**: audit 0 errors, tests and typecheck pass, `settledSweep` is `[]` on all four routes in Chromium and Firefox.
