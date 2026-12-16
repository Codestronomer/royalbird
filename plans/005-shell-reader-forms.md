# 005 — Shell, reader and forms: performance and state transitions

- **Status**: DONE (R2: Block, fixed; re-review Approve)
- **Commit**: e62fae0
- **Severity**: MEDIUM
- **Category**: Performance / Interruptibility / Cohesion
- **Owner**: agent S
- **Estimated scope**: `shell.css`, `reader.css`, 4 component edits

Read `plans/README.md` first (vocabulary, rules, contract, verification) and `docs/design/prototype-brief.md` §3. Then read every file you will edit, in full.

## Files you own

- `src/styles/rb/shell.css`, `src/styles/rb/reader.css`
- `src/components/rb/reading-rule.tsx`, `src/components/rb/masthead.tsx`, `src/components/rb/menu-sheet.tsx`, `src/components/rb/dispatch.tsx`
- `src/components/rb/reader/end-of-issue.tsx`

Do not edit `rb-shell.tsx`, `motion.css`, `base.css`, `cover.tsx`, `imageComicReader.tsx` (page turns stay instant), or anything outside the list.

## Problem

Four findings from the audit (`plans/README.md` §2):

1. **Reading rule on the main thread.** `reading-rule.tsx:26`: a scroll listener schedules a rAF that writes `transform: scaleX()` every frame. A CSS `scroll()` timeline does the same on the compositor with no JavaScript.
2. **Menu sheet has two entrance layers and no exit.** `shell.css:140` slides the sheet in, and `shell.css:161` then staggers its links with a uniform `calc(60ms + var(--i) * 40ms)`. Closing unmounts instantly (`{open && <MenuSheet/>}` in `masthead.tsx`).
3. **Subscribe success teleports.** `dispatch.tsx` replaces the form with a message: a jarring state change at a rare, positive moment.
4. **The end of an issue arrives with no motion.** `end-of-issue.tsx` is the one emotional beat in the reader and the only place delight is allowed there.

## Target

### Timeline

| # | Element | Role | Kind | Motion | Timing |
|---|---|---|---|---|---|
| 1 | Reading rule | Feedback | Scrub | CSS `scroll(root block)` timeline on `.rb-reading-rule`; JS only when unsupported | linear |
| 2a | Menu sheet (open) | Lead | State | Keep: opacity + `translateY(-8px)`, `--rb-dur-sheet` 360ms, `--rb-ease-drawer`. **Remove** the per-link stagger | unchanged |
| 2b | Menu sheet (close) | Lead | State | Exit: opacity → 0, `translateY(-8px)`, **180ms, `--rb-ease-out`**; then unmount | exits are shorter than entries |
| 3a | Dispatch form layer | Support | State | On success: opacity → 0 and `filter: blur(2px)` over 160ms `--rb-ease-out`, then `visibility: hidden` | — |
| 3b | Dispatch success layer | Lead | State | After 120ms: opacity 0 → 1 and `translateY(8px)` → 0 over 240ms `--rb-ease-out`; a 20px check mark whose stroke draws over 360ms (`stroke-dashoffset`) | — |
| 3c | Dispatch error message | Support | State | `rb-fade` 160ms; no shake | — |
| 4a | End-of-issue label | Support | State | fade 240ms | 0ms |
| 4b | End-of-issue next cover (or the "in the works" line) | Lead | State | fade + rise 16px, 480ms `--rb-ease-out` | 0ms |
| 4c | Primary button | Support | State | fade + rise 10px, 320ms | 120ms |
| 4d | Secondary button / Dispatch compact | Support | State | fade 240ms | 180ms |

### Details

**1. Reading rule.** In `shell.css`, inside the guard (`@supports (animation-timeline: scroll())` + `no-preference`):

```css
@keyframes rb-reading-rule { from { transform: scaleX(0); } to { transform: scaleX(1); } }
.rb-reading-rule[data-driven='css'] {
  transform-origin: left;
  animation: rb-reading-rule linear both;
  animation-timeline: scroll(root block);
}
```

In the component, an effect checks `CSS.supports('animation-timeline: scroll()')` and `prefers-reduced-motion`. If the timeline is supported, set `data-driven="css"` and **attach no listeners**. Otherwise keep today's passive listener + rAF. (An animation outranks the inline `transform` the fallback writes, so there is no conflict even before the effect runs.)

**2. Menu sheet.** In `masthead.tsx` introduce a `closing` state. `requestClose()` sets it; Escape, a click on the button, a link click, the route change and a focus-trap exit all go through it. While `closing`: the sheet gets `data-state="closing"`, plays `rb-sheet-out` and unmounts on `animationend` (safety timeout 260ms). Scroll lock is released and focus returns to the Menu button **at the start of closing**, so the page is interactive immediately. Re-opening during the exit cancels it (state back to open; no stuck sheet). Remove `animation-delay: calc(60ms + var(--i, 0) * 40ms)` and the `--i` usage so links no longer stagger. Reduced motion: opacity only, 120ms.

**3. Dispatch.** Keep one `aria-live="polite"` region mounted from the start (empty until success) so the announcement is reliable. Stack the form layer and the success layer in one CSS grid cell (`grid-area: 1 / 1`) so the container never changes height. Drive it with `data-state="idle | sending | done | error"` on a wrapper and CSS transitions (interruptible), not keyframes. Both the band and the compact variants use it. Width-hold on the button while sending is unchanged.

**4. End of issue.** CSS keyframe animations on mount with `animation-fill-mode: both` so delayed pieces do not flash first. Same values for the "next issue" variant and the "in the works" variant (cover → heading line). Plays once per mount (the controls toggling must not remount it). Reduced motion: every piece fades 160ms, no delays, no movement. Page turns, zoom, thumbnails and the shortcuts dialog stay instant; do not touch them.

### What does NOT move

- Reader page turns, zoom, view-mode switch, thumbnails (`M`), shortcuts help (`?`), chrome show/hide (existing 200ms opacity stays).
- Masthead on scroll; the colophon; the theme switch.
- The menu's contents once the sheet is open (links appear with the sheet: one entrance per container).
- The compact Dispatch's idle/sending states.

## Repo conventions to follow

- Tokens: `--rb-ease-out`, `--rb-ease-drawer`, `--rb-dur-*` from `tokens.css`. Keyframes `rb-rise`, `rb-fade` exist in `base.css`.
- Guard for any scrub: `plans/README.md` §6.

## Steps

1. Reading rule (item 1).
2. Menu close (item 2); remove the link stagger.
3. Dispatch layers (item 3), both variants; add the check mark SVG.
4. End-of-issue animations (item 4).
5. Verify; the reader needs mocked data (see below).

## Boundaries

- No copy or layout changes. No new dependencies.
- Do not animate anything in `imageComicReader.tsx`.
- Never send a real subscribe request: intercept `**/subscribers**` with `page.route` (success and a 500).
- Never write to the backend from reader checks: mock `**/api/reading-progress/**` and the manifest (`**/api/comics/*/reader`) and titles (`**/api/comics/titles/*`) as the earlier reader work did, using `~/content/plates` image URLs.

## Verification

Follow `plans/README.md` §7. Specific checks:

- **Reading rule (`/blog/the-art-of-sequential-storytelling`, 1440 and 390):** in Chromium `getAnimations()` shows a `ScrollTimeline` on the rule and no scroll listener is registered by the component; the rule is 0 at the top, ≈1 at the bottom, ≈0.5 mid-page; in Firefox the JS fallback produces the same values.
- **Menu (390):** open, close with the button, with Escape and by tapping a link: each plays the 180ms exit and then the sheet is gone from the DOM; spamming open/close 10 times in 1s never leaves a stuck sheet or a locked scroll; focus returns to the Menu button; `prefers-reduced-motion`: opacity only.
- **Dispatch (`/about`, 1440 and 390):** idle → sending → done: the container height is constant (measure before and after), the form fades while the message arrives, the check draws; with the 500 mock the error appears with a 160ms fade; the live region announces (check `aria-live` content). Compact variant inside the end-of-issue screen works too.
- **End of issue (mocked manifest, last page + next):** pieces arrive in the order above and the whole thing is settled within ≈ 700ms; with a manifest that has no next issue, the "in the works" variant plays; toggling reader controls does not replay it.
- **Feel check:** record the menu close at 10% speed: the exit should read as the entry run backwards, faster. The Dispatch crossfade should read as one object changing state, not two overlapping layers; if you see the two states double-exposed, raise the blur to 3px (never above 5px).
- **Done when**: audit shows the reading-rule `scroll-raf` warning gone (the fallback branch may keep it with a `motion-audit-ignore: fallback only` comment), tests and typecheck pass, and all reader states still behave exactly as before.
