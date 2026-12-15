# Prototype brief — read this first

You are one of five agents building a prototype of the **Edition** design direction for the Royal Bird Studios website (a comics and animation studio in Abuja, Nigeria). The full design spec is `docs/design/direction.md` in this repo. This brief tells you the rules, what already exists, and how to verify. Your own prompt tells you your scope.

## 1. Where things are

| What | Where |
|---|---|
| **Your working copy** | `/Users/macbookpro/dev/royalbird/royalbird-fe-edition` (git worktree, branch `design/edition`) |
| **Prototype site (dev server, hot reload)** | http://localhost:3002 — already running; never start, stop or restart it |
| **Current site, DO NOT TOUCH** | `/Users/macbookpro/dev/royalbird/royalbird-fe` and http://localhost:3001 |
| Backend API | http://localhost:8000/api — **GET requests only** (see §3) |
| Design spec | `docs/design/direction.md` — read the sections named in your prompt in full |

All edits happen **only** under `/Users/macbookpro/dev/royalbird/royalbird-fe-edition`, and only in the files your prompt lists. Use absolute paths. The stack is Next.js 15 (App Router, React 19, TypeScript, pnpm). Path alias `~/` = `src/`. In Next 15, `params` and `searchParams` in pages are Promises.

## 2. What already exists (the foundation — read-only for you)

**Styles** (`src/styles/rb/`): `tokens.css`, `base.css` are shared; do not edit them. You each own one area stylesheet (`shell.css`, `home.css`, `comics.css`, `reader.css`, `editorial.css`), all already imported by `src/app/(main)/layout.tsx`. Put your styles there. **Read `tokens.css` and `base.css` completely before writing any CSS.**

- Root: everything renders inside `<div class="rb" data-scheme="light|dark">`.
- **Use semantic tokens only**, so components work on every ground and in dark mode: `--rb-bg`, `--rb-fg`, `--rb-muted`, `--rb-line` (hairline), `--rb-sunk`, `--rb-action` / `--rb-action-hover` / `--rb-on-action` (the crimson primary button), `--rb-accent-text` (crimson text; "New"), `--rb-numeral` (violet), `--rb-focus`, `--rb-cover-shadow`. Palette tokens (`--rb-paper`, `--rb-night`, …) are only for defining a ground. **No hex colours in your CSS** except where your prompt says so (the reader).
- **Grounds** (class on a `<section>`): `rb-ground-paper` (default), `rb-ground-sunk`, `rb-ground-night`, `rb-ground-royal`. Rules: at most one Royal section per page; never put Night and Royal next to each other; in dark mode Paper becomes Night automatically.
- **Layout:** `.rb-section` (vertical padding), `.rb-page` (named-line 12-column grid; direct children sit in the wrap; `.rb-full` bleeds), `.rb-wrap` (simple centred wrap), `.rb-cols` (12-col grid inside a wrap), spread helpers `.rb-spread__verso` (5 cols) / `.rb-spread__recto` (7 cols, bleeds to the outer viewport edge) / `.rb-spread--flip`. Below 900px everything stacks, recto first. Spread markup: `<section class="rb-section"><div class="rb-page rb-spread"><div class="rb-spread__verso">…</div><div class="rb-spread__recto">…</div></div></section>`.
- **Type classes:** `rb-display-xl|l|m`, `rb-heading`, `rb-title`, `rb-deck` (italic), `rb-body-l`, `rb-body`, `rb-small`, `rb-ui`, `rb-label` (12px uppercase sans — the only uppercase allowed), `rb-muted`, `rb-num` (tabular figures), `rb-numeral` (violet), `rb-measure` (68ch), `rb-prose` (+ `rb-dropcap`) for running text.
- **Rules:** `rb-rule` (hairline), `rb-oxford` (the 3-3-1px double rule that opens a major section on Paper).
- **Buttons/links:** `rb-btn rb-btn--primary` (crimson, **one per view**), `rb-btn rb-btn--secondary`, `rb-btn--block`, `rb-link` (text link with a trailing →; `rb-link--plain` removes the arrow), `rb-icon-btn`. Status text: `rb-status rb-status--new|forthcoming`.
- **Cover:** `rb-cover` (+ `--s|--m|--l` max widths) — normally used through the component below.
- **Credits** `rb-credits`, **contents list** `rb-contents*` — normally used through components.
- **Motion keyframes:** `rb-rise`, `rb-clip-in`, `rb-fade`; easing and duration variables `--rb-ease-out`, `--rb-ease-in-out`, `--rb-ease-drawer`, `--rb-dur-press|hover|ui|sheet|reveal`. Reduced motion is already handled globally in `base.css`.

**Components** (`src/components/rb/`): `Cover` (`cover.tsx`), `Credits` (`credits.tsx`), `ContentsList` (`contents-list.tsx`), `StatusLabel` (`status-label.tsx`), `ShareButton` (`share-button.tsx`), `Statement` (`statement.tsx`), `Dispatch` (`dispatch.tsx` — placeholder returning null until the shell agent finishes; keep importing it as specified). Read each file's props before use. Images always go through `Cover` or `~/components/comic/coverImage` (`CoverImage`), never bare `next/image`, so a failed image shows a title card instead of a broken glyph.

**Data** (server-side): `getCatalogue()`, `findIssue()`, `nextIssueInSeries()` and the types `IssueView`, `SeriesView`, `Catalogue` in `~/lib/catalogue`. They return fully formatted view models (catalogue numbers "RB 003", "No. 02", cleaned synopsis, credits with placeholders removed, cover line, status). **Never format raw API fields yourself**; use `~/lib/editorial` (`formatDateLong`, `formatDateCompact`, `formatPages`, `joinMeta`, …). Editorial overlay content (loglines, key art) is in `~/content/catalogue`; plates in `~/content/plates`; switches in `~/content/flags`. Other API calls go through `~/lib/api` (`api.getBlogPosts`, `api.getReaderManifest`, …).

**Legacy:** `ink.css`, `lab.css`, `landing-v2.css` and old components still exist and are still imported. Do not extend them and do not edit them. Do not reuse the old classes (`lab-*`, `v2-*`, `ink-*`) in new markup, with two exceptions named in your prompt. A bridge shell (`rb-shell.tsx`) still mounts the OLD nav and footer until the shell agent replaces them; ignore how they look.

## 3. Hard rules

1. **No git state changes.** Never run `git add/commit/stash/checkout/switch/restore/reset/clean/rebase/merge/branch/worktree`. Read-only git (`status`, `diff`, `log`, `show`) is fine. The orchestrator commits.
2. **Edit only your own files** (listed in your prompt). Four other agents edit other files at the same time. If you need a change in a file you don't own, don't make it: work around it, and describe it in your report.
3. **Don't run** `next build`, `pnpm build`, `pnpm dev`, `pnpm start`, `pnpm test:e2e`, or anything that starts or stops servers. **Don't** install, remove or upgrade dependencies. **Don't** edit `.env*`, `package.json` or lockfiles.
4. **The database is a shared cloud MongoDB (maybe production). Never write to it.** GET requests only to the API. No POST/PUT/PATCH/DELETE from scripts. (Pages themselves may make their normal requests, e.g. the reader saving progress; don't script extra writes.) No uploads, no emails.
5. **Never invent facts.** Credits, dates, statistics, team members, quotes and page counts must come from the API or from `~/content/*`. If a section needs content that doesn't exist yet, omit the section or render an honest empty state, and add a `// TODO(owner): …` comment. Use only the copy given in your prompt or in `direction.md` (§4 voice rules). No emoji. No exclamation marks. Avoid: legend(s), tapestry, magic, breathe life, ignite, soul, journey, adventure, epic, sanctuary, unleash, immersive, revolution.
6. **No images from journal posts** anywhere (`SHOW_POST_IMAGES` is false). Journal pages are text-only for now.
7. Keep to the spec's visual rules: sentence-case display type (uppercase only for `rb-label`); minimum text size 12px; form inputs 16px; touch targets 44×44; corner radius 0; no gradients; no borders on artwork; **no text laid over images**; one primary button per view; Royal ground at most once per page.
8. **Motion:** only `transform`, `opacity` and (for the cover-story reveal) `clip-path`. Never `transition: all`. Hover effects live inside `@media (hover: hover) and (pointer: fine)`. Press feedback `scale(0.97)`. No animation on keyboard actions, page turns or theme switch. Use the easing/duration tokens.
9. **Server components by default.** Add `'use client'` only to the smallest component that needs state, effects or browser APIs.
10. **Accessibility:** one `<h1>` per page, a sensible heading order, landmarks, visible focus (already global), `aria-label`s on icon-only controls, alt text per direction.md §11, and nothing that depends on hover.
11. Scratch files (scripts, screenshots) go in your scratch directory, never in the repo.
12. If something looks broken in a file you don't own, wait a minute and re-check (other agents' edits hot-reload), then report it rather than fixing it.

## 4. Verification (do all of this before reporting)

- `pnpm typecheck` and `pnpm test` in the worktree must pass. If they fail in a file you don't own, another agent may be mid-edit: wait and retry; report it if it persists.
- Check in a browser with headless Playwright against **http://localhost:3002**. Import: `import { chromium } from '/Users/macbookpro/dev/royalbird/royalbird-fe/node_modules/@playwright/test/index.mjs'` and run with `node script.mjs` from your scratch directory. Viewports: **390×844** (mobile: `isMobile: true, hasTouch: true`), **768×1024**, **1440×900**. Dark mode: `context.addInitScript(() => localStorage.setItem('theme','dark'))` before navigating.
- For every page you touch, at all three widths, assert: HTTP 200 (or the intended status); `document.documentElement.scrollWidth === clientWidth` (no horizontal overflow); no console errors; no broken images (`img.complete && img.naturalWidth === 0`); computed font sizes ≥ 12px for text; headings in order.
- Take screenshots (full page) at 390 and 1440, light and dark, and **look at them** (open the PNGs). Compare them against the wireframes and rules in `direction.md`. Fix what looks wrong: spacing that is cramped, type that is too small or too loud, misalignment, anything that looks like the old site.
- Keyboard: tab through your page; focus must be visible and in a logical order.

## 5. Final report (concise)

1. Files created/changed, one line each.
2. What you verified, and how (commands, results, screenshot paths).
3. Deviations from the spec and why; anything not done; `TODO(owner)` items; changes needed in files you don't own.
