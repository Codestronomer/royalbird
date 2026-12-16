# 002 — Home: scroll choreography

- **Status**: DONE (R1: Approve; finding fixed and re-reviewed)
- **Commit**: e62fae0
- **Severity**: MEDIUM
- **Category**: Missed opportunities / Cohesion
- **Owner**: agent H
- **Estimated scope**: `home.css` + 5 small component edits

Read `plans/README.md` first (vocabulary, rules, contract, verification) and `docs/design/prototype-brief.md` §3. Then read every file you will edit, in full.

## Files you own

- `src/styles/rb/home.css`
- `src/components/rb/home/*.tsx`
- `src/app/(main)/page.tsx`

Do not edit `motion.css`, `base.css`, `rb-shell.tsx`, `statement.tsx`, `cover.tsx`, or anything outside the list.

## Problem

The home page is a stack of beautifully laid-out sections that all arrive at once and then sit still. Scrolling it feels like looking at a screenshot. Current state (grep for each class before you start; if the markup differs from this description, STOP and report):

- Cover story: `.rb-cover-story`, `.rb-cover-story__recto` (key art cell, ≥900px), `.rb-cover-story__cover` (mobile cover). It already has a first-visit reveal (`cover-reveal.tsx`: `rb-clip-in` on the art, `rb-rise` on the verso lines). **Leave that alone.**
- Now publishing: an Oxford rule + label, then one `.rb-series-spread` per series, each a `.rb-page.rb-spread` with `.rb-spread__verso` (contains `.rb-series-spread__text`) and `.rb-spread__recto` (contains `.rb-series-spread__art`); alternate spreads carry `.rb-spread--flip`.
- Plates (Night): `.rb-plates__head`, `.rb-plates__opener-frame` (16:9 full-bleed), `.rb-plates__row` (horizontal scroll-snap scroller) with `.rb-plates__item` figures, each holding `.rb-plates__frame` (image) and a caption.
- Journal teaser: `.rb-journal-teaser__lead` and `.rb-journal-teaser__list` with `.rb-journal-teaser__row` rows.
- Statement (Royal): handled by the foundation; **do not touch it**.

## Target

### Timeline (scroll-based, in page order)

| # | Element | Role | Kind | Motion | Range / timing |
|---|---|---|---|---|---|
| 1 | `.rb-cover-story__recto` (≥900px only) | Decoration | Scrub | Key art lags the scroll: `.rb-scrub-parallax`, `--rb-parallax-y: 40px` | exit 0 → 100% |
| 2 | "Now publishing" Oxford rule | Decoration | Reveal once | `data-reveal="rule"` | 700ms in-out |
| 3 | "Now publishing" label | Support | Reveal once | `data-reveal="fade"`, `--rb-delay: 120ms` | 560ms |
| 4 | Series spread, verso | Lead | Scrub | ≥900px: `.rb-scrub-x`, `--rb-scrub-x: -28px` (flip: `+28px`). ≤899px: `.rb-scrub-rise`, `--rb-scrub-y: 24px` | entry 0 → 75% |
| 5 | Series spread, recto (the cover) | Lead | Scrub | ≥900px: `.rb-scrub-x`, `--rb-scrub-x: 48px` (flip: `-48px`). ≤899px: `.rb-scrub-rise`, `--rb-scrub-y: 24px` | entry 0 → 75% |
| 6 | Plates head (heading block, controls) | Support | Reveal once | `data-reveal-stagger` on `.rb-plates__head` | default tier |
| 7 | Plates opener frame | Lead | Scrub | `clip-path: inset(0 0 14% 0)` → `inset(0)` | entry 0 → 60% |
| 8 | Each `.rb-plates__frame` (not the caption) | State indication | Scrub (inline axis) | The plate nearest its snap position is full; neighbours sit at opacity 0.55, scale 0.97 | see below |
| 9 | Journal lead | Lead | Reveal once | `data-reveal` (default tier) | 560ms |
| 10 | Journal list rows | Support | Reveal once | `data-reveal-stagger="1"` + `data-reveal-size="s"` on `.rb-journal-teaser__list` | starts one beat after the lead |

Relationships: 4 and 5 are *together* (one spread, one gesture: the two pages come together). The verso and recto travel in opposite directions, so the spread reads as pages closing toward the gutter. Nothing inside a spread animates separately (one entrance per container).

### Exact values

```css
/* home.css — all scrub rules inside the guard from plans/README.md §6 */

/* 4–5: spread convergence */
.rb-series-spread .rb-spread__verso { --rb-scrub-x: -28px; }
.rb-series-spread .rb-spread__recto { --rb-scrub-x: 48px; }
.rb-series-spread .rb-spread--flip .rb-spread__verso,   /* check which element carries --flip and match it */
.rb-series-spread.rb-spread--flip .rb-spread__verso { --rb-scrub-x: 28px; }
.rb-series-spread.rb-spread--flip .rb-spread__recto { --rb-scrub-x: -48px; }
@media (max-width: 899px) {
  /* stacked layout: rise instead of slide */
  .rb-series-spread .rb-spread__verso,
  .rb-series-spread .rb-spread__recto { animation-name: rb-scrub-rise; --rb-scrub-y: 24px; }
}

/* 7: plates opener */
@keyframes rb-opener-unveil { from { clip-path: inset(0 0 14% 0); } to { clip-path: inset(0); } }
.rb-plates__opener-frame {
  animation: rb-opener-unveil linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 60%;
}

/* 8: plate focus. Inline view timeline of the nearest scroller (.rb-plates__row) */
@keyframes rb-plate-focus {
  0%, 100% { opacity: 0.55; transform: scale(0.97); }
  36%, 66% { opacity: 1; transform: none; }
}
.rb-plates__frame {
  animation: rb-plate-focus linear both;
  animation-timeline: view(inline);
  animation-range: cover 0% cover 100%;
}
```

The 36–66% plateau is a starting estimate: with snap-start alignment the active plate sits at about 45% (mobile) to 56% (desktop) of its `cover` range. Measure with `scrubSamples` on the row (scroll it to each snap position) and tune the plateau so exactly one plate is at full opacity at every rest position, at 390, 768 and 1440. Mark `.rb-plates__frame` with `data-motion-live` so `settledSweep` skips it. The cover-story art is parallaxed on `.rb-cover-story__recto` (a different element from the one the first-visit `rb-clip-in` runs on), so both can run.

### What does NOT move

- Cover-story verso, mobile cover, buttons: the first-visit reveal is the only entrance (rare tier). Parallax is a scroll-out effect on a different element.
- Everything inside a spread (credits, contents list, buttons, covers' hover lift): the convergence carries it.
- Plates captions and controls; the counter keeps its existing JS (functional state, not decoration).
- Statement, Dispatch, Colophon.

## Repo conventions to follow

- Exemplar for guarded scroll CSS: the statement fill in `src/styles/rb/motion.css`.
- Exemplar for reveal markup: `plans/README.md` §5. In TSX put `data-reveal` attributes on the elements; set variables with `style={{ '--rb-delay': '120ms' } as React.CSSProperties}`.

## Steps

1. Add `data-reveal` markup (items 2, 3, 6, 9, 10) in `series-spread.tsx` / `page.tsx` / `plates.tsx` / `journal-teaser.tsx`.
2. Add classes `rb-scrub-x` to the verso/recto wrappers and `rb-scrub-parallax` on the cover-story recto in TSX where classes are needed; write the rules above in `home.css` inside the guard.
3. Write the plates rules; tune the plateau by measurement.
4. Run the verification below; fix; re-run.

## Boundaries

- Do not change layout, copy, data or spacing. Motion properties and the minimum attributes only.
- No new dependencies. No JavaScript added for scrubs. The only new client code allowed is none.
- If a selector does not match the real markup, STOP and report rather than inventing structure.

## Verification

Follow `plans/README.md` §7 on `/`, at 390, 768, 1440, light and dark. Specific checks:

- Spread: sample `.rb-series-spread .rb-spread__recto` at 6 scroll positions while the spread enters; `tx` goes from ±48 to 0 monotonically (≥900px) and `ty` 24 → 0 (≤899px); `overflowSweep` stays 0 throughout; flipped spreads move the other way.
- Parallax: at `scrollY = 0` the key art is exactly where it was before this plan (compare against a screenshot from `git stash`-free reasoning: `ty === 0`); it moves ≤ 40px by the time the hero has left.
- Plates: at each snap position of the row exactly one `.rb-plates__frame` has opacity 1; neighbours ≈ 0.55; at 390 and 1440. Keyboard arrows and the Next/Previous buttons still scroll one plate; the counter still updates.
- Journal: below the fold, rows start hidden (`data-armed`), reveal in index order with the shrinking delays, and stay revealed on scrolling back up.
- Firefox: every element above is static and visible (no stuck opacity); reveal-once still works.
- Reduced motion: no transforms; the journal fades.
- **Feel check**: open the DevTools Animations panel at 10% speed while scrolling past the first series spread. The verso and recto should arrive together and settle at the same moment. Look at it again at normal speed: if the cover seems to "swim", reduce `--rb-scrub-x` on the recto to 32px.
- **Done when**: audit has 0 errors, no new warnings that you cannot justify, tests and typecheck pass, and the screenshots show the page in its final state at rest on both widths.

## Orchestrator note after sign-off (owner follow-ups)

- **Plates (owner request):** the opener is now the first slide of the row. There is one continuous gallery of eight plates, the counter runs 01 / 08, and the opener-unveil clip animation and separate opener markup/styles are gone. ArrowLeft / ArrowRight on the focused row step one plate (`plates-controls.tsx`). Details in `docs/design/direction.md` §7.9.
- **Masthead (owner request, shell):** not part of this plan; see `docs/design/direction.md` §7.1 for the two-end bar.
- **Home hero (owner request, after 08e0e54):** the cover story was replaced by the studio hero (`studio-hero.tsx`, `.rb-hero*`, `hero-reveal.tsx`). The parallax scrub moved with it to `.rb-hero__recto` (`--rb-parallax-y: 40px`); the first-view clip-in + rise still plays once per session. `cover-story.tsx`, `cover-reveal.tsx` and `continue-link.tsx` are removed.
