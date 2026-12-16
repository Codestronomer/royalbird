# 004 — Editorial: journal, article and Studio choreography

- **Status**: DONE (R1: Block, fixed; re-review Approve)
- **Commit**: e62fae0
- **Severity**: MEDIUM
- **Category**: Missed opportunities / Cohesion
- **Owner**: agent E
- **Estimated scope**: `editorial.css`, 4 component edits, 1 new small client component

Read `plans/README.md` first (vocabulary, rules, contract, verification) and `docs/design/prototype-brief.md` §3. Then read every file you will edit, in full.

## Files you own

- `src/styles/rb/editorial.css`
- `src/components/rb/editorial/*.tsx` (including one new file below)
- `src/app/(main)/blog/page.tsx`, `src/app/(main)/blog/[slug]/page.tsx`, `src/app/(main)/about/page.tsx`
- `src/components/blog/tableOfContents.tsx`, `src/components/blog/tocMobile.tsx`

Do not edit `legal` pages, `mdx-components.tsx` bodies' structure, `motion.css`, `base.css`, or anything outside the list.

## Problem

Reading surfaces must stay still. But the structure around them (the journal list, the article's closing block, the Studio's process and contact sections) arrives without any sense of order, and the article's side contents list gives no sign of where you are. The Studio's "How a page is made" is a real sequence (script, thumbnails, pencils, inks, colours, letters) shown as an inert grid.

Current structure (grep first; STOP and report on a mismatch): `.rb-journal-lead`, `.rb-journal-list` with `.rb-journal-list__item` rows; article `.rb-article-head`, `.rb-prose`, end matter and `.rb-next`; the Studio page sections in `about/page.tsx` (Night opener with `PLATE_OPENER`, "The studio", "How a page is made" numbered steps, Royal statement, "Work with us"); the sticky contents aside from `tableOfContents.tsx`.

## Target

### Timeline

| # | Element | Role | Kind | Motion | Timing |
|---|---|---|---|---|---|
| 1 | Journal header, lead | Static | none | above the fold | — |
| 2 | Oxford rule above the journal list | Decoration | Reveal once | `data-reveal="rule"` | 700ms |
| 3 | Journal list rows | Support | Reveal once | `data-reveal-stagger` + `data-reveal-size="s"` on `.rb-journal-list` | shrinking `s` table |
| 4 | Article header, deck, byline, body, tables, code | Static | none | reading surface | — |
| 5 | Article end matter (tags, like/save/share) | Support | Reveal once | `data-reveal="fade"` | 560ms |
| 6 | "Next in the journal" block | Lead | Reveal once | Oxford rule `data-reveal="rule"`, then the block `data-reveal`, `--rb-delay: 140ms` | — |
| 7 | Contents list (≥3 `h2`s): active section marker | State indication | State | The link for the section being read gets `aria-current="location"`; its colour and a 2px marker change over 160ms | on scroll position |
| 8 | Studio opener plate (above the fold) | Decoration | Scrub | `.rb-scrub-parallax`, `--rb-parallax-y: 32px` on a wrapper around the image frame | exit 0 → 100% |
| 9 | "How a page is made" heading | Lead | Reveal once | `data-reveal` | 560ms |
| 10 | The six steps | Support | Reveal once, *sequence* | `data-reveal-stagger` on the steps container, default tier. Each step's top hairline draws (`scaleX` 0 → 1 from the left, 700ms in-out) as the step is revealed | order carries meaning (pipeline order), so the stagger is intentional |
| 11 | "Work with us": the two columns, and the Oxford rule | Support | Reveal once | rule `data-reveal="rule"`, columns `data-reveal-stagger` | default tier |

### Details

- **Contents spy (7).** New client component `src/components/rb/editorial/contents-spy.tsx` (`'use client'`): an `IntersectionObserver` over the article's `h2[id]` elements with `rootMargin: '-80px 0px -60% 0px'`; the topmost intersecting heading's id sets `aria-current="location"` on the matching contents link and removes it from the others. Mount it only where the contents list exists. The visual change is CSS only:

```css
.rb-contents-link { transition: color var(--rb-dur-hover) var(--rb-ease-out); }
.rb-contents-link[aria-current="location"] { color: var(--rb-fg); }
.rb-contents-link::before {                      /* 2px marker, transform only */
  content: ''; position: absolute; inset-block: 0.15em; left: 0; width: 2px;
  background: var(--rb-numeral); transform: scaleY(0); transform-origin: top;
  transition: transform var(--rb-dur-hover) var(--rb-ease-out);
}
.rb-contents-link[aria-current="location"]::before { transform: scaleY(1); }
```

  Use the real class names from `tableOfContents.tsx`. This is a function (it shows where you are); keep it quiet. Not applied on the `<details>` disclosure variant below 1200px.

- **Step hairline draw (10).** The hairline is a pseudo-element:

```css
@media (prefers-reduced-motion: no-preference) {
  .rb-step::before { transform: scaleX(0); transform-origin: left; }
  .rb-step[data-revealed]::before {
    transform: none;
    transition: transform 700ms var(--rb-ease-in-out) var(--rb-delay, 0ms);
  }
}
```

  Only hide the hairline when the step is armed (`.rb-step[data-armed]:not([data-revealed])::before`) so no-JS and above-the-fold cases stay drawn. Adapt the selector to the real step markup.

### What does NOT move

- Article header, body, tables, code, figures, and the legal pages: reading surfaces.
- The Royal statement on `/about`: the foundation owns its fill effect; do not add anything.
- Journal lead, list hover (existing underline draw).
- Contents list on the `<details>` variant and the mobile layout.

## Repo conventions to follow

- Reveal attributes and stagger tables: `plans/README.md` §5. Guard for scrub: §6.
- Exemplar of a small client island in this folder: `src/components/rb/home/continue-link.tsx` (guards, swallows errors).

## Steps

1. Add the reveal attributes (items 2, 3, 5, 6, 9, 10, 11).
2. Wrap the Studio opener image frame and add the parallax class and variable (item 8).
3. Build `contents-spy.tsx`, mount it in the article page, write the CSS (item 7).
4. Write the step hairline rules (item 10).
5. Verify and tune.

## Boundaries

- No copy, layout or data changes. Do not reintroduce post images (`SHOW_POST_IMAGES` stays false).
- The only new client component is `contents-spy.tsx`.
- STOP and report on any markup mismatch.

## Verification

Follow `plans/README.md` §7 on `/blog`, `/blog/the-art-of-sequential-storytelling` (has contents), `/blog/typography-as-character` (has a table), `/about`, at 390, 768, 1440, light and dark. Specific checks:

- Journal: rows reveal in order, stay revealed when scrolling back up; Tab order and link targets are unchanged while rows are still hidden.
- Contents spy (1440, article with ≥3 `h2`s): scroll to each `h2`; exactly one link has `aria-current="location"` and it is the right one; no layout shift; no console errors; the page's tables and code still scroll inside their own boxes.
- Studio: opener parallax moves ≤ 32px and never exposes a gap under the masthead (screenshot at `scrollY = 200`); the six steps reveal in pipeline order with the hairlines drawing; Night opener and Royal statement are not adjacent (§6.3 unchanged).
- Reduced motion: no movement anywhere; steps fade; hairlines are static.
- Firefox / WebKit: opener static; reveal-once works; contents spy works (it is `IntersectionObserver`).
- **Feel check**: the six steps at 10% speed should read as a production line, left to right, top to bottom, not as a loading skeleton. If it feels slow, cut the hairline draw to 500ms.
- **Done when**: audit 0 errors, tests and typecheck pass, `settledSweep` is `[]` on all pages, and the article header and body show no motion at all.
