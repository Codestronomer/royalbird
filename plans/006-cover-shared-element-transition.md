# 006 — Cover → issue page shared-element transition (spike)

- **Status**: DONE (shipped, `ENABLE_COVER_TRANSITION = true`; R2: Block, fixed, re-review Approve at dee988b; follow-up fixed in 50ff464)
- **Commit**: e62fae0 (plan); implemented on top of a91a756
- **Severity**: LOW (delight with real risk; ships only if reliable)
- **Category**: Missed opportunities (spatial consistency)
- **Owner**: agent V (built on glm-5.3-flash)
- **Scope**: 3 new files, 3 edits (edits: `cover.tsx`, `rb-shell.tsx`, `flags.ts`)

**Orchestrator notes after delivery.**

- The styles name `.rb-issue-cover .rb-cover` (the 460px cover), not the `.rb-issue-cover` grid cell (523px). This is accepted: the plan's own acceptance item is that the landing box equals the destination cover's box.
- `TransitionLink` registers the normalized pathname with the commit waiter, so a link with a query or hash still matches `usePathname()`.

Read `plans/README.md` first (vocabulary, rules, verification) and `docs/design/prototype-brief.md` §3.

## Files you own

- `src/components/rb/motion/transition-link.tsx` (new, client)
- `src/components/rb/motion/transition-settled.tsx` (new, client)
- `src/styles/rb/transitions.css` (created empty by the foundation; already imported in the layout)
- `src/components/rb/cover.tsx` (use `TransitionLink` when `href` is set)
- `src/components/rb/rb-shell.tsx` (mount `<TransitionSettled />` only)
- `src/content/flags.ts` (add `ENABLE_COVER_TRANSITION = true`)

Do not edit page components, `motion.css`, or the comics/home area files.

## Problem

Tapping a cover in a list or spread loads a different page with no sign of where you went. The cover you tapped *is* the cover on the destination page, so it should travel: lift out of the spread and land as the large cover on the issue page. That is spatial consistency, the best reason to animate there is.

Tier: occasional (a reader opens an issue a handful of times per visit). The movement is on-screen (position and size change), so `ease-in-out` at 380ms is right.

## Constraints that make this hard

- Next.js 15.5 App Router navigates on the client. CSS cross-document `@view-transition` does not apply. The React `<ViewTransition>` component is not in stable React 19.2. So the transition has to be started by hand with `document.startViewTransition()`.
- The update callback passed to `startViewTransition` must return a promise that resolves **after the new route has rendered**. Resolve it too early and you capture the old page; never resolve it and the page freezes.
- A `view-transition-name` must be unique in the document at capture time.
- Back/forward navigation must remain the browser default.

## Target

### Behaviour

`TransitionLink` (wraps `next/link`, same props) intercepts a click only when **all** hold: `ENABLE_COVER_TRANSITION`, `document.startViewTransition` exists, `prefers-reduced-motion` is not `reduce`, the click is a pointer-generated primary-button click (`event.detail >= 1`: no meta/ctrl/shift/alt, not middle, and not keyboard or assistive-tech activation, which arrives as `detail === 0`), the link is same-origin, and the path starts with `/comics/` and does not end with `/read`. Otherwise it behaves exactly as a normal `Link`.

On an intercepted click:

1. Find the link's `.rb-cover` element. If there is not exactly one, fall back to a normal navigation.
2. Set `style.viewTransitionName = 'rb-cover'` on it. Set `data-rb-vt="cover"` on `<html>`. Make sure no other element has the name: if the current page already has a `.rb-issue-cover` (clicking "Also from" on an issue page), set its `style.viewTransitionName = 'none'` first.
3. `const t = document.startViewTransition(() => navigateAndWait(href))` where `navigateAndWait` calls `router.push(href)` and returns a promise that `TransitionSettled` resolves once React has committed the target route: `usePathname()` equals the target path, in the effect. Then wait for the destination cover image to decode (`.rb-issue-cover img`, `img.decode()`, errors ignored). `Cover` uses `next/image` with different `sizes` in lists and on the issue page, so the destination is usually a different file that may not have loaded, and the cover would otherwise land as an empty frame. **Deadline: 2500ms from the click** (amended after R2's review; it was 1500ms). If the commit has not landed when the deadline wins, **skip the transition** (`transition.skipTransition()`) instead of resolving: resolving captures the old page as the "new" snapshot, an old→old dissolve. The navigation carries on and lands plainly. The decode wait shares the same deadline and never skips once the commit has landed.
   - **Orchestrator correction:** do **not** wait on `requestAnimationFrame` inside the update callback. While it is pending, the document's rendering is suppressed, and animation frames may not run, so a frame wait can stall every transition until the timeout. React commits and runs effects without frames.
4. On `t.finished` (success, skip or error) remove the inline name and the `data-rb-vt` attribute.

`TransitionSettled` is a tiny client component that holds the pending resolver in module scope and resolves it from an effect keyed on `pathname`.

`TransitionLink` calls a caller's own `onClick` first and does nothing if that handler called `preventDefault()`.

### Styles (`transitions.css`)

The destination only carries the name while a cover transition is running, so no duplicate-name problem can arise at rest:

```css
/* the issue page's large cover is the landing spot while a cover transition runs */
html[data-rb-vt='cover'] .rb-issue-cover { view-transition-name: rb-cover; }

/* ::view-transition pseudo-elements live on the root: custom properties defined on .rb
   do not reach them, so these are literal values (same as --rb-ease-in-out). */
::view-transition-group(rb-cover) {
  animation-duration: 380ms;
  animation-timing-function: cubic-bezier(0.77, 0, 0.175, 1);
}
::view-transition-old(rb-cover),
::view-transition-new(rb-cover) { animation-duration: 380ms; }
::view-transition-old(root),
::view-transition-new(root) { animation-duration: 180ms; }   /* rest of the page: quick crossfade */

@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }
}
```

Confirm the real class of the issue page's large cover (`.rb-issue-cover` per `src/components/rb/comics/issue-spread.tsx`); if the markup differs, STOP and report.

### What does NOT run

Back/forward; navigation to `/read`; links that are not covers; modified clicks; keyboard activation (Enter/Space on a focused cover); any browser without the API. All are plain navigation.

## Repo conventions to follow

- Flags live in `src/content/flags.ts`. Components are small and named by role in `src/components/rb/motion/`.
- `Cover` with an `href` is used in series spreads (home and catalogue), the catalogue issue row and "Also from"; all of them should benefit without further edits. The menu sheet's release card renders `Cover` **without** an `href`, so it is unaffected. The reader's end-of-issue screen (`reader/end-of-issue.tsx`) also renders a `Cover`: check where it links. A `/read` target is excluded by the rule above; an issue-page target must work or fall back cleanly.

## Steps

1. Create the two components and the CSS; add the flag.
2. Use `TransitionLink` in `cover.tsx` for the `href` branch; mount `TransitionSettled` in `rb-shell.tsx`.
3. Test every path below. If any acceptance item fails after a reasonable attempt, **revert your edits to `cover.tsx` and `rb-shell.tsx`, leave the new files, set the flag to `false`, and report why.** Do not ship a flaky transition.

## Boundaries

- No dependencies. No changes to route files or data fetching.
- A transition may never delay navigation by more than the 2500ms deadline. When it wins before the commit, the transition is skipped. A page may never be left frozen or half-rendered.

## Verification

Chromium (Playwright), `/` → a series cover → `/comics/<slug>`, and `/comics` → cover → issue page, at 1440 and 390:

- `document.getAnimations()` contains animations whose `effect.pseudoElement` starts with `::view-transition-group(rb-cover)` during the click (sample 100–200ms after click); the cover's bounding box on the destination at the end equals the destination cover's box.
- **Who resolved it:** log, for every transition, whether the update promise was resolved by `TransitionSettled`, skipped at the deadline, or superseded, and the time from click to `t.ready`. A transition that lands must be resolved by `TransitionSettled`; one that only completes through the deadline is a **FAIL**. Report the click-to-ready time for a warm route and for a cold one (destination cover not yet cached). A cold route that outruns the deadline must skip and land plainly, never capture old→old.
- **Also from:** issue page → an "Also from" cover → the other issue page. The old page's `.rb-issue-cover` gets an inline `view-transition-name: none`. Confirm it does not survive onto the destination if React reuses the element, and that the cover still travels.
- Screenshots at ≈0, 120, 240 and 380ms after the click show the cover travelling and the rest of the page fading; the final frame equals a normal load of the issue page (pixel-compare the settled frame with a direct visit).
- The destination page's own console and network are clean; no duplicate-name warning (`InvalidStateError` / "Unexpected duplicate view-transition-name" in the console).
- Slow route: delay the RSC payload by 800ms: the transition holds, then completes. A route that never loads (`r.abort()`) or outruns the deadline ends on the destination plainly, with the transition skipped and nothing frozen.
- Keyboard: focus a cover and press Enter → plain navigation, no transition state.
- Back and forward: no transition, no stuck pseudo-elements; the `data-rb-vt` attribute is gone.
- Click spam: three rapid clicks on different covers: the last navigation wins, no stuck state. Platform note: while a transition is active the browser's `::view-transition` pseudo tree intercepts pointer hit-testing, so real rapid pointer clicks are swallowed rather than superseding; supersede is exercised with programmatic clicks (`.click()` is itself plain navigation now, since it has `detail: 0`).
- Reduced motion (`reduce: true`): plain navigation. Firefox and WebKit: either the transition works or the link is a plain navigation; nothing breaks.
- Cmd/ctrl-click opens a new tab normally.
- **Feel check**: record at 10% speed. The cover should read as one object changing size; if the old and new image visibly double-expose, ensure both covers use the same image URL and `object-fit: cover` at the same aspect ratio (they do: 663/1025). Look again the next day.
- **Done when**: every item passes, or the flag is `false` with a written reason.

## Review outcome (R2, `plans/review/006.md`)

**Block** on two items, both fixed by agent V on top of `268f0e1`:

1. Keyboard Enter was intercepted. The guard now requires `event.detail >= 1`.
2. A cold route could hit the old 1500ms deadline before committing, producing an old→old capture. The deadline is now 2500ms and a timeout skips the transition instead of resolving.

Non-blocking items also taken: diagnostics are development-only; a superseded run is recorded as skipped; the pending resolver is cleared on timeout, supersede and failure; the root crossfade carries a 2px blur for its 180ms (paired 10x frames showed the two pages' text blending into a soft wash while the cover group stays sharp).

V's measurements after the fixes:

- Focused cover + Enter: no `data-rb-vt`, no diagnostic, no pseudo animations, plain navigation.
- RSC delayed 3000ms (past the cap): transition skipped at 2590ms, zero `::view-transition-*` animations, destination landed plainly at 3657ms.
- RSC delayed 800ms: holds, then completes with the transition.
- Live clicks: cold settled at 1816ms; warm at 1387ms and 1113ms.

R2's re-review at `dee988b` was **Approve** (Enter is plain navigation; 3000ms-delayed RSC skips at ~2.5s and lands plainly; 800ms delay settles; live clicks settle at 545–555ms; blur only on the root). One non-blocking follow-up it found is also fixed in `50ff464`: a superseded slow run's late deadline could cancel the newer run's pending resolver. The callback now returns when the run is no longer active and `cancelRouteCommit` is token-aware. Reproduced and verified: run 2 settles (settledMs 2336, readyMs 2348, travel animation present) while run 1 records `skipped (superseded)`.
