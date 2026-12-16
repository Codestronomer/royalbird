# 001 orchestrator follow-ups — reveal engine and reduced-motion base — R1 review (Gate 4)

Scope: `git diff 1b59416..ce49d4c -- src/components/rb/motion/reveal-root.tsx` and `git diff 1b59416..a91a756 -- src/styles/rb/base.css`, with `src/styles/rb/motion.css` read for context (the reveal tiers, scrub primitives and the 160ms reduced-motion fade the base change interacts with). Behaviour verified on http://localhost:3002 (Chromium + Firefox read-only; reduced-motion emulation). **WebKit is unavailable in this environment (no compatible Playwright build); it was not installed, per instructions.**

## What passed (measured, not assumed)

- **Suspense-boundary detection (`reveal-root.tsx:34–48`).** The previous-sibling walk with a per-ancestor `closes` counter handles nested boundaries, the pending/errored markers `$?`/`$!` (via `data.startsWith('$')`), and Activity `&`/`/&`. Position is cached in a `WeakMap`, so repeated scans are O(1) per element. Empirically: no `RevealRoot:` dev warning on `/`, `/blog`, `/about` or two articles — consistent with no reveal target currently sitting inside a server boundary now that `blog/[slug]/loading.tsx` is deleted. The article's reveal targets arm and reveal normally (`settledSweep` `[]` on the article at 390/768/1440), which was the point of removing the spinner.
- **Re-arm on effect re-run (`reveal-root.tsx:81–95`).** Armed-but-not-revealed elements are re-observed with the new observer after the old one is disconnected in cleanup; revealed elements are skipped; stagger children skip attribute rewrites but still re-arm. `io.observe` on an already-observed target is a no-op per spec, so the double-observe path is safe. No console noise across route changes and fast refresh in testing.
- **The "already visible or scrolled past → `data-revealed`" guard** still only applies at scan time; an armed element that gets jumped past stays hidden until it re-enters the viewport from the top, then reveals once. That is the documented reveal-once behaviour (§5) — verified end-to-end on the article's end matter (hidden after an End-key jump, reveals on the way back up and on a normal descent).
- **Reduced-motion fade restored (`base.css:717–727`).** Armed reveals keep their 160ms opacity fade under reduce; measured on the home page: `settledSweep` `[]`, `overflowSweep` 0, no transforms on any reveal or scrub element at any scroll stop.

## Part 1 — Findings table

| Before | After | Why |
| --- | --- | --- |
| `base.css:724–727` — `.rb *:not([data-armed])` zeroes `transition-duration` for everything *except* armed elements, for the element's lifetime (`data-armed` is never removed) | Zero unconditionally and force the one exception where it belongs: base.css `.rb *, .rb *::before, .rb *::after { transition-duration: 0.001ms !important; }`; in motion.css's reduce block make the fade win: `.rb [data-armed][data-revealed] { transition: opacity 160ms var(--rb-ease-out) !important; }` | The carve-out is broader than the single transition it protects (opacity, 160ms, motion.css:70–72). Any transition declared on an armed element itself escapes reduced motion for good. Measured today the leak list is empty — every armed element's computed `transition-duration` under reduce is opacity-only — but the exposure is real: `.rb-next__link` (editorial.css:541) is itself an armed anchor, and `.rb-journal-teaser__lead`, `.rb-article__end`, the step `<li>`s are armed containers one hover rule away from the same trap. STANDARDS a11y: reduced motion drops movement; this fix makes the exception impossible to leak through. LOW, latent. |

## Part 2 — Verdict

**Feel-breaking regressions** — none. The Suspense guard leaves server-streamed HTML untouched (the documented §5 tradeoff, warned once in dev only), and no route currently trips it.

**Missed simplifications** — none. The comment-marker walk replaces three `suppressHydrationWarning`s with one deterministic rule; the legacy article spinner is gone with it, and articles reveal again.

**Performance** — none. Scans are rAF-debounced, the boundary test is cached per element, and the MutationObserver watches only the reveal root's childList/subtree.

**Interruptibility & timing** — none. Reveals are transitions; re-observation after an effect re-run is a no-op for already-observed targets.

**Origin, physicality & cohesion** — none.

**Accessibility** — the base.css exemption breadth (finding 1, LOW — currently latent, zero live leaks measured). The 160ms opacity fade is exactly the "gentler, not zero" behaviour STANDARDS asks for; only the blast radius of the exception is wrong, and the named two-line change removes the trap for every later plan.

**Approve** — with the exception-narrowing fix recommended at the next touch of these files; nothing in it blocks the wave.

---

# Re-review at dee988b

Re-ran only the reduced-motion checks the finding touches. Chromium, reduced-motion emulation; writes mocked.

- **The carve-out is gone** (`base.css:717–727`): one unconditional rule zeroes `transition-duration` for every element and pseudo-element under reduce. `motion.css`'s reduce block now declares `.rb [data-armed][data-revealed] { transition: opacity 160ms var(--rb-ease-out) !important; }`, winning by specificity + importance.
- **The fade still plays:** probed an armed element on `/` — after reveal under reduce, computed `transition-duration: 0.16s`, `transition-property: opacity`, opacity reaches 1.
- **Leak sweep on the four pages I used before** (`/`, `/blog`, `/about`, the article, scrolled to the bottom in each): home, blog and about return **zero** transitions surviving reduce; the article returns exactly one survivor — `.rb-next__link` (armed+revealed) at `0.16s / opacity`, which is the intended reveal fade itself, not a leak. No non-opacity transition survives anywhere.

Nothing adverse observed in the new end-of-issue gating (`data-eoi-played` + `backwards` fill): the reduced-motion pieces use the same gated selectors with a `!important` 160ms opacity-only fade, consistent with the exception pattern — its full behavioural pass belongs to plan 005's reviewer.

**Verdict: Approve.** The original verdict stands and the LOW finding is lifted: the trap is closed — the only transition that can survive reduced motion is the intended 160ms opacity fade on a revealed element.
