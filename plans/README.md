# Edition motion — plans

Commit stamp: `e62fae0` · Branch `design/edition` · Prototype on http://localhost:3002

Goal: make the Edition prototype feel interactive as you scroll and use it, without turning an editorial press into a template. Motion should pace the page the way a good layout paces a magazine: the art arrives, the type settles, the structure reveals itself. It must never slow a reader down.

## 1. The motion vocabulary

Four kinds of motion. Every animation in these plans is exactly one of them.

| Kind | What drives it | Reversible? | Used for |
|---|---|---|---|
| **Scrub** | The scroll position (CSS `animation-timeline`, off the main thread, no JS) | Yes: scroll back and it unwinds | Layout choreography: spreads converging, key-art parallax, plates focus, text fill, progress rules |
| **Reveal once** | An `IntersectionObserver` flips an attribute once; CSS transitions do the motion | No: fires once, then stays | Rows, headings and rules entering below the fold |
| **State** | A user action | Interruptible (transitions) | Menu close, form success, end-of-issue |
| **Navigation** | A route change (View Transitions API) | n/a | Cover → issue page (spike, plan 006) |

Why this split: scrub is the right tool where the page *is* the timeline (a spread that assembles as you arrive). It is the wrong tool for text you are trying to read, because it keeps changing under your eye. Reveal-once fits that case: the content arrives once and then stays still.

## 2. Audit of the current motion (improve-animations, vetted against the code)

| # | Sev | Category | Location | Finding | Plan |
|---|---|---|---|---|---|
| 1 | MEDIUM | Missed | home / comics / studio | Everything is static while scrolling; spreads, plates and rules have no arrival | 002, 003, 004 |
| 2 | MEDIUM | Performance | `src/components/rb/reading-rule.tsx:26` | Scroll listener + rAF writes `transform` every frame on the main thread | 005 |
| 3 | MEDIUM | Cohesion | `src/styles/rb/shell.css:140`, `:161` | Menu sheet slides in *and* its links stagger (two entrance layers); stagger is uniform 40ms | 005 |
| 4 | MEDIUM | Interruptibility | `src/components/rb/masthead.tsx` | Menu has an entrance but no exit; it unmounts instantly | 005 |
| 5 | LOW | Missed | `src/components/rb/dispatch.tsx` | Subscribe success swaps the form for a message with no transition | 005 |
| 6 | LOW | Missed | `src/components/rb/reader/end-of-issue.tsx` | The end of an issue, the rarest emotional beat, appears with no motion | 005 |
| 7 | LOW | Missed | cover links | A cover tapped in a list jumps to a new page; nothing says where it went | 006 |
| 8 | LOW | Performance | `src/components/rb/home/plates-controls.tsx:37` | rAF on scroll for the counter | Cleared: functional state; not worth a timeline |

Cleared as already correct: button press (`scale(0.97)`, 120ms), link underline draw, cover hover lift (gated), the once-per-session cover-story reveal (rare tier), reader chrome opacity, share-menu entrance. Baseline `node scripts/motion-audit.mjs`: 0 errors, 3 warnings (the three above and the cover shadow transition).

## 3. What we are deliberately NOT animating

| Idea | Verdict | Reason |
|---|---|---|
| Masthead shrinking or hiding on scroll | No | Constant, high-frequency; spec §6.8 says none |
| Reader page turns, zoom, view mode, thumbnails (`M`), help (`?`) | No | 100+ per session; keyboard-initiated |
| Smooth-scroll or scroll-jacking library | No | Fights the reader; hurts accessibility; adds a dependency |
| Cover 3D tilt on mouse move | No | Decorative gimmick; wrong register for an editorial press |
| Parallax on text or on lists of covers | No | Hurts legibility; the page keeps moving under what you read |
| Animation on article body, legal pages, the issue index figures | No | These are reading surfaces |
| Above-the-fold entrance on the issue page and article header | No | Content first; the shared-cover transition (006) is the one arrival |
| Counters, progress rings, confetti | No | No data to count; wrong tone |
| Motion library (Motion, GSAP, Lenis) | No | CSS timelines + CSS transitions + WAAPI cover everything here; `layout` animations run on the main thread |

## 4. Rules for every plan

These extend `docs/design/prototype-brief.md` §3. Rule 8 there ("Motion") is superseded by this section; the other rules still apply (no git state changes, no DB writes, edit only your files, no invented content).

1. **Frequency first.** Each animation names its tier: *rare* (once per visit or less), *occasional*, or *frequent*. Frequent = no animation.
2. **Properties:** `transform` and `opacity` by default. `clip-path` for image reveals. The only paint-cost exceptions are listed in the plan that uses them, marked `/* motion-audit-ignore: reason */`.
3. **Easing:** tokens only: `--rb-ease-out`, `--rb-ease-in-out`, `--rb-ease-drawer`. Scrub always uses `linear` (scroll is the clock). Never `ease-in`.
4. **Distance and duration:** reveal-once 380–700ms, travel ≤ 16px. Scrub travel ≤ 48px. UI state changes ≤ 300ms (the menu sheet is the documented 360ms exception).
5. **One entrance per container.** If the container animates, its children do not. Stagger only siblings.
6. **Stagger is never uniform.** Use the shrinking tables in §5. Total stagger ≤ 200ms.
7. **Content is visible without motion.** The initial hidden state exists only (a) inside `@supports (animation-timeline: …)` and `@media (prefers-reduced-motion: no-preference)`, or (b) after JavaScript has armed an element that is below the fold. No JS, no support, or reduced motion: everything is simply there.
8. **Never cause horizontal overflow** at any scroll position. `.rb-section` already has `overflow-x: clip`; keep translate offsets ≤ 48px.
9. **Reduced motion:** movement and scrub off; opacity-only fades ≤ 200ms where they aid comprehension. The foundation implements this for the shared primitives; anything you write yourself must do the same.
10. **Hover motion** only inside `@media (hover: hover) and (pointer: fine)`.
11. **Interactive stays interactive:** every element is clickable and focusable the instant it is visible, whatever its animation state.
12. **`animation-timeline` after `animation`.** The `animation` shorthand resets `animation-timeline`; declare the timeline on the following line.

## 5. The motion contract (provided by plan 001 — already built when you start)

Files: `src/styles/rb/motion.css` (imported in the layout), `src/components/rb/motion/reveal-root.tsx` (mounted once in `RbShell`). **You do not edit these.** If you need something they don't provide, write it in your own area stylesheet inside the guard in §6 and tell the orchestrator.

### Reveal once (JS-armed)

Mark markup, not CSS:

| Attribute | Meaning |
|---|---|
| `data-reveal` (or `="rise"`) | Fades in and rises 14px (default tier: 560ms) |
| `data-reveal="fade"` | Opacity only |
| `data-reveal="rule"` | A rule draws left to right (`scaleX` 0 → 1, 700ms, in-out). Put it on an `<hr className="rb-oxford">` or any 1px/7px rule element |
| `data-reveal="clip"` | An image reveals top to bottom (`clip-path`, 700ms, in-out) |
| `data-reveal-size="s"` | Smaller tier for rows and product UI: 380ms, 8px |
| `data-reveal-stagger` | On a *container*: its direct children reveal as one group; the container itself does not animate. The value is the index of the first child (default `0`; use `1` to start a list one beat after a lead element) |
| `data-reveal-base="336"` | On a stagger container: adds this many milliseconds to every child's stagger delay, so the group starts inside the previous beat's reveal (60% of its duration) instead of after it |
| `style={{ '--rb-delay': '80ms' }}` | Extra delay on a single element |

Stagger tables (set by `RevealRoot`; index capped at 5):

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Delay (default) | 0 | 60 | 110 | 150 | 180 | 200 ms |
| Rise (default) | 16 | 12 | 10 | 10 | 8 | 8 px |
| Delay (`size="s"`) | 0 | 40 | 70 | 90 | 105 | 115 ms |
| Rise (`size="s"`) | 8 | 8 | 6 | 6 | 6 | 6 px |

Behaviour you can rely on: elements already in the viewport at load are never hidden (no flash); elements below the fold are hidden after hydration and revealed once as they enter; elements added later (client fetches, route changes) are picked up; with reduced motion they fade in over 160ms with no movement; in print everything is visible. Attributes it writes: `data-armed`, `data-revealed`.

**Suspense boundaries:** server-rendered HTML inside a React Suspense boundary (a route's `loading.tsx`, or a server `<Suspense>`) is left static. React hydrates such a boundary after `RevealRoot` has run, at a moment it does not expose, and changing attributes first is a hydration mismatch. Development builds log one `RevealRoot:` warning when this happens. If a route must stream and still reveal, raise it with the orchestrator; never paper over it with `suppressHydrationWarning`. Journal articles had a legacy `loading.tsx` for this reason, and it has been removed.

### Scrub (CSS only)

Add a class; set variables inline for exceptions:

| Class | Effect | Range |
|---|---|---|
| `.rb-scrub-rise` | `translateY(var(--rb-scrub-y, 28px))` → 0 | entry 0% → 70% |
| `.rb-scrub-x` | `translateX(var(--rb-scrub-x, -28px))` → 0 (signed) | entry 0% → 75% |
| `.rb-scrub-parallax` | `translateY(0)` → `var(--rb-parallax-y, 40px)` | exit 0% → 100% |
| `.rb-scrub-rule` | `scaleX(0)` → 1 from the left | entry 10% → 80% |
| `.rb-scroll-progress` | `scaleX(0)` → 1 over the document scroll | `scroll(root block)` |

Also provided by the foundation: the Royal statement text fills from muted to full top to bottom as it crosses the viewport (`.rb-statement__text`), and its footer reveals once.

An element that is already fully in view at load sits at its final state (the entry range is behind it), so above-the-fold elements need no special handling.

## 6. Writing your own scrub (guard template)

Never put `animation-timeline` outside this guard (the audit fails the build if you do):

```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    @keyframes rb-my-effect {
      from { transform: translateX(var(--rb-scrub-x, 0)); }
      to   { transform: none; }
    }
    .my-element {
      animation: rb-my-effect linear both;
      animation-timeline: view();          /* AFTER the shorthand */
      animation-range: entry 0% entry 75%;
    }
  }
}
```

An animation on the same element as another (e.g. the cover-story's first-visit `rb-clip-in`) would be overridden by the `animation` shorthand. Put your scrub on a different element (a wrapper or a grid cell).

## 7. Verification protocol (every wave-1 plan)

Mechanical:

```
cd /Users/macbookpro/dev/royalbird/royalbird-fe-edition
node scripts/motion-audit.mjs <your files>      # 0 errors; justify or remove warnings
pnpm typecheck && pnpm test
```

Browser, using `scripts/motion-lib.mjs` (read its header comment first):

1. **Scrub is real:** in Chromium, `scrubSamples()` at ≥5 scroll positions across the element's entry range; the transform/opacity changes monotonically and ends at the final state. `page.evaluate(() => el.getAnimations().map(a => a.timeline?.constructor.name))` reports `ViewTimeline`/`ScrollTimeline`.
2. **Settled:** `settledSweep()` returns `[]` on every page you touched (nothing stuck hidden or displaced while in the middle of the viewport).
3. **No overflow:** `overflowSweep()` is `0` at 390, 768, 1440.
4. **Fallback:** run steps 2 and 3 in **Firefox** (`launch('firefox')`; no scroll timelines there, so scrub elements must simply be static and visible; reveal-once still works) and in **WebKit**.
5. **Reduced motion:** `newPage(browser, { reduce: true })`: no transform on any reveal or scrub element at any scroll position; reveals fade only.
6. **Dark mode:** repeat 1–2 once with `dark: true`.
7. **Interruption:** scroll down then up quickly through the effect; nothing sticks, nothing jumps, no console errors.
8. **Look at it:** screenshots at three scroll positions through each effect (before, mid, after) at 390 and 1440. Open them. Slow-motion check: you cannot judge feel from code; describe what you saw.

## 8. Execution

| Wave | Plan | Owner | Model | Depends on |
|---|---|---|---|---|
| 0 | 001 Motion foundation | orchestrator | — | — |
| 1 | 002 Home scroll choreography | agent H | deepseek-v4.1-flash | 001 |
| 1 | 003 Comics choreography | agent C | glm-5.3-flash | 001 |
| 1 | 004 Editorial choreography | agent E | deepseek-v4.1-flash | 001 |
| 1 | 005 Shell, reader and forms | agent S | glm-5.3-flash | 001 |
| 2 | 006 Cover → issue transition (spike) | agent V | glm-5.3-flash | 002, 003 (touches `cover.tsx`) |
| 3 | 007 Review and QA | two reviewers + orchestrator | both, cross-reviewing | 002–006 |

Wave 1 plans own disjoint files, so they run in parallel. Status:

| Plan | Status |
|---|---|
| 001 | DONE |
| 002 | DONE (R1 Approve; finding fixed, re-reviewed) |
| 003 | DONE (R2 Approve) |
| 004 | DONE (R1 Block, fixed; re-review Approve) |
| 005 | DONE (R2 Block, fixed; re-review Approve) |
| 006 | DONE (shipped; R2 Block, fixed, re-review Approve; follow-up fixed) |
| 007 | DONE: Gates 1–5 passed (results in `plans/007-review-and-qa.md`) |

A plan is DONE only when Gates 1–5 pass and its reviewer approves (`007-review-and-qa.md`).

### Orchestrator follow-ups in the wave-1 commit

These are in the same diff as the agents' work. Review them with the plan whose files they touch.

- **Foundation (`reveal-root.tsx`):**
  - Never touches server-rendered HTML inside a Suspense boundary (§5). This fixes the hydration mismatch on streamed routes and replaces three `suppressHydrationWarning`s.
  - Observes already-armed elements again when its effect re-runs.
- **`blog/[slug]/loading.tsx` removed.** It was a legacy spinner; see `docs/design/prototype-status.md`.
- **Reduced motion (`base.css`):** armed reveals keep their 160ms opacity fade; it was zeroed by the global rule.
- **002:** the plates opener clips its *top* band. The bottom band was always below the viewport, so the effect was invisible. (Later, at the owner's request, the opener was folded into the row as slide 01 and the opener unveil was removed, and the home cover story was replaced by the studio hero: see `prototype-status.md`.)
- **003:**
  - `ContentsList` has an opt-in `reveal` prop, set only by "In this series"; the home contents list stays static.
  - The issue page's Oxford rule draws in.
- **004:** the contents-spy marker sits in a 14px margin strip. At `left: 0` it touched the first letter and read as a text caret.
- **005:**
  - Dispatch's `role="status"` region is filled only on success. The message used to be always in the DOM, so screen readers read it before anyone subscribed and never announced it.
  - `inert={closing}` is a lint fix.
