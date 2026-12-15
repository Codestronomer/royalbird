# 007 — Review and QA gate

- **Status**: TODO
- **Commit**: e62fae0
- **Severity**: HIGH (nothing ships without it)
- **Category**: Review
- **Owner**: two reviewer agents (cross-review) + orchestrator

Motion that passes the audit can still feel wrong, and agents that wrote it are the worst judges of it. This plan separates authors from reviewers and puts numbers on the cost.

## Gate 1 — mechanical (orchestrator, after each wave)

```
node scripts/motion-audit.mjs            # 0 errors; every warning justified in the diff
pnpm typecheck && pnpm test
pnpm next lint --dir src/components/rb --dir src/lib --dir src/content --dir "src/app/(main)" --dir src/hooks --dir src/components/comic --dir src/components/blog
node /…/scratchpad/tools/verify-edition.mjs    # 16 routes x 3 widths x 2 schemes, 0 problems
```

## Gate 2 — motion behaviour (orchestrator)

For every route, in Chromium, Firefox and WebKit, light/dark and `reduced-motion`:

- `settledSweep()` is `[]`; `overflowSweep()` is 0 at 390, 768, 1440.
- Scrub elements animate in Chromium (`ViewTimeline` / `ScrollTimeline` present) and are static in Firefox.
- Reduced motion: no element has a non-identity transform at any scroll stop on any reveal or scrub element.
- No console errors; no `InvalidStateError` from view transitions.

## Gate 3 — cost (orchestrator)

Scroll the home page top to bottom in Chromium with CPU throttled 4× (CDP `Emulation.setCPUThrottlingRate`), once with motion and once with `reducedMotion: 'reduce'`, recording requestAnimationFrame intervals. Report p50 / p95 frame time and the number of frames over 33ms for both runs. **Pass:** the difference in p95 is under 4ms and there are no more than 3 extra frames over 33ms. Also record the home page's total JS added by this work (bytes of new client components; must be under 6 KB gzipped).

## Gate 4 — independent review

Two reviewers, each reading the OTHER authors' diffs (a model never reviews its own output):

| Reviewer | Model | Reviews |
|---|---|---|
| R1 | glm-5.3-flash | 002 (home), 004 (editorial) |
| R2 | deepseek-v4.1-flash | 003 (comics), 005 (shell/reader/forms), 006 (transition) |

Each reviewer:

1. Reads `/Users/macbookpro/.agents/skills/review-animations/STANDARDS.md` completely and `plans/README.md` §3–§4.
2. Reads the diff `git diff e62fae0..HEAD -- <the plan's files>` plus the plan itself.
3. Produces **Part 1: findings table** (`Before | After | Why`, one row per issue, each with `file:line` and an exact value from STANDARDS.md) and **Part 2: verdict** grouped by tier (feel-breaking, missed simplifications, performance, interruptibility, origin/cohesion, accessibility), ending in **Block** or **Approve**, using the skill's own criteria: any feel-breaking regression, any animation on a keyboard/high-frequency action, `scale(0)` or `ease-in` on UI, or a non-compositor animation with an easy compositor fix is a Block.
4. Writes the report to `plans/review/<plan-number>.md`. Reviewers do not edit source.

## Gate 5 — visual

The orchestrator takes screenshots at three scroll positions through every effect (before, mid, after) at 390 and 1440 and looks at each one. Anything that looks cramped, janky, double-exposed or timid goes back to the author with a screenshot.

## Resolution

A Block or a failed gate returns to the plan's author (same agent session, via follow-up) with the exact finding. Re-run only the failed gates. A plan is DONE when Gates 1–5 pass and the reviewer says Approve.
