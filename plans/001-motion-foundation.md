# 001 — Motion foundation

- **Status**: DONE
- **Commit**: e62fae0
- **Severity**: HIGH (everything else builds on it)
- **Category**: Cohesion & tokens
- **Owner**: orchestrator (not delegated)
- **Estimated scope**: 4 files created, 3 edited

## Problem

Five agents will each need entrance, scrub and stagger behaviour. Without shared primitives they would write five incompatible versions: different hidden states (some visible without JS, some not), different stagger maths, and unguarded scroll timelines that would run on the clock in browsers without support.

## Target

Created:

- `src/styles/rb/motion.css`: tokens, the reveal-once styles, the scrub primitives, the Royal statement fill, print and reduced-motion handling. Imported in `src/app/(main)/layout.tsx` after `base.css`.
- `src/components/rb/motion/reveal-root.tsx`: client component, mounted once in `RbShell`.

Edited:

- `src/components/rb/rb-shell.tsx`: mount `<RevealRoot />`.
- `src/components/rb/statement.tsx`: the foot (attribution and link) gets `data-reveal="fade"`.
- `src/styles/rb/base.css`: `.rb-section { overflow-x: clip; }` so translated spreads can never create horizontal scroll.

Exact values:

```css
/* tokens (motion.css, inside .rb) */
--rb-reveal-dur: 560ms;      /* size s: 380ms */
--rb-reveal-rule-dur: 700ms;
--rb-reveal-y: 14px;

/* reveal once: hidden only after arming, transition only once revealed */
@media (prefers-reduced-motion: no-preference) {
  .rb [data-armed]:not([data-revealed]) { opacity: 0; transform: translateY(var(--rb-y, 14px)); }
  .rb [data-armed][data-revealed] {
    transition:
      opacity var(--rb-reveal-dur) var(--rb-ease-out) var(--rb-delay, 0ms),
      transform var(--rb-reveal-dur) var(--rb-ease-out) var(--rb-delay, 0ms);
  }
}
```

`RevealRoot` algorithm:

1. On mount and on every `pathname` change: if there is no `IntersectionObserver`, do nothing (everything stays visible).
2. Scan `[data-reveal]` and the direct children of `[data-reveal-stagger]` (adding `data-reveal="rise"` to children that have none).
3. For each element not yet armed or revealed: if its rect intersects the viewport (top < innerHeight × 0.98 and bottom > 0) mark `data-revealed` immediately and never hide it; otherwise set `data-armed`, set `--rb-delay` / `--rb-y` from the stagger tables when it is a stagger child, and observe it.
4. Observer: `rootMargin: '0px 0px -10% 0px'`, `threshold: 0.01`; on intersect set `data-revealed` and unobserve.
5. A `MutationObserver` on `#main-content` (childList, subtree) re-scans, debounced to one rAF, so client-fetched content is armed too.
6. Cleanup disconnects both observers.

## Repo conventions to follow

- Tokens: `--rb-ease-out` etc. already exist in `tokens.css`; add only the three above.
- Component style: client components are small, named by role, in `src/components/rb/<area>/`.

## Steps

1. Write `motion.css` and `reveal-root.tsx` per Target and `plans/README.md` §5.
2. Import `~/styles/rb/motion.css` in the layout after `base.css`; mount `RevealRoot`; edit `statement.tsx` and `base.css`.
3. Write `scripts/motion-smoke.mjs` (a fixture check of the contract against `/about`, `/` and `/comics`) and run it.

## Boundaries

- Do not edit any area stylesheet or component outside the files listed.
- No new dependencies.

## Verification

- `node scripts/motion-audit.mjs` → 0 errors.
- Chromium: `/about` scrub elements animate (`ViewTimeline` present), the Royal statement fill progresses top to bottom; Firefox: statement text is plain `--rb-fg` (no transparent text), nothing hidden.
- `settledSweep` on `/` and `/about` returns `[]` in Chromium and Firefox; `overflowSweep` is 0.
- Reduced motion: statement is plain colour, reveals are opacity-only.
- `forced-colors: active`: statement text stays visible.
- **Done when**: the contract in `plans/README.md` §5 works as written and the existing `pnpm typecheck && pnpm test` pass.
