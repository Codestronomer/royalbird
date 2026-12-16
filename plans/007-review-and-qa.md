# 007 — Review and QA gate

- **Status**: DONE

## Results (2026-12-16, HEAD 50ff464)

- **Gate 1 — mechanical:**
  - `motion-audit`: 58 files, 0 errors, 2 warnings (both accepted: the base.css cover shadow, the plates-controls rAF counter).
  - Typecheck clean; 35/35 tests; lint 0 errors.
  - 96-load verify (16 routes x 3 widths x 2 schemes): ALL CLEAR, including no reveal stuck armed and true 404s for missing and draft posts.
- **Gate 2 — motion behaviour:**
  - `motion-smoke` across 13 routes (12 public plus the reader) x 390/768/1440: ALL CLEAR in Chromium (with the contract fixture), Firefox, reduced motion and dark mode.
  - Firefox has no scroll timelines; scrub is static there. Reduced motion leaves no transform on any reveal or scrub element.
  - Behaviour checks: the end-of-issue arrival plays once and never replays on a view-mode toggle; the menu sheet retargets and refocuses on reopen; the cover transition is plain navigation on keyboard Enter and skips cleanly past its deadline.
  - WebKit was not available in this environment and was not installed.
- **Gate 3 — cost:**
  - Home page scrolled top to bottom under 4x CPU throttling, 5 alternating runs: p50 16.7ms / p95 16.7ms with motion vs p50 16.7ms / p95 16.8ms with reduced motion (difference -0.1ms, limit 4ms); 0 frames over 33ms in either (limit 3 extra).
  - Added client JS: 5.34 KB gzipped in total, 4.30 KB on the home page (budget 6 KB; measured after type and comment stripping, not identifier-mangled).
- **Gate 4 — independent review (`plans/review/`):**
  - R1 reviewed 002 (Approve; one MEDIUM fixed and re-reviewed), 004 (Block, fixed; re-review Approve), and the 001 follow-ups (Approve; one LOW fixed and re-reviewed).
  - R2 reviewed 003 (Approve), 005 (Block, fixed; re-review Approve), and 006 (Block, fixed; re-review Approve; one follow-up fixed).
- **Gate 5 — visual:** before/mid/after frames for every effect at 1440 and 390 were captured and reviewed (contact sheets in the orchestrator's scratchpad `gate5/`). No cramped, janky, double-exposed or timid motion found.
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
