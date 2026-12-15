/**
 * Browser helpers for checking motion. Import from a script run with `node`:
 *
 *   import { launch, newPage, scrubSamples, overflowSweep, settledSweep, engineSupport }
 *     from '/Users/macbookpro/dev/royalbird/royalbird-fe-edition/scripts/motion-lib.mjs';
 *
 * Engines: 'chromium' (default), 'firefox', 'webkit'. Chromium implements scroll-driven
 * animations; Firefox does not (yet), so it is the fallback check: content must stay
 * visible and in place when a timeline is unsupported.
 */
import { existsSync } from 'node:fs';
import { chromium, firefox, webkit } from '/Users/macbookpro/dev/royalbird/royalbird-fe/node_modules/@playwright/test/index.mjs';

const ENGINES = { chromium, firefox, webkit };
export const BASE = 'http://localhost:3002';

// Playwright wants specific browser builds. When the exact one is not cached, fall back to a
// compatible cached build (Firefox 1532 works). WebKit has no compatible cached build here:
// run `npx playwright install webkit` to enable it; until then it is skipped.
const CACHE = `${process.env.HOME}/Library/Caches/ms-playwright`;
const FALLBACK = { firefox: `${CACHE}/firefox-1532/firefox/Nightly.app/Contents/MacOS/firefox` };

export async function launch(engine = 'chromium') {
  const type = ENGINES[engine];
  if (!existsSync(type.executablePath())) {
    if (FALLBACK[engine] && existsSync(FALLBACK[engine])) return type.launch({ executablePath: FALLBACK[engine] });
    throw new Error(`ENGINE_UNAVAILABLE: ${engine} (run: npx playwright install ${engine})`);
  }
  return type.launch();
}

/** New page. `reduce: true` emulates prefers-reduced-motion: reduce. */
export async function newPage(browser, { w = 1440, h = 900, mobile = w < 600, reduce = false, dark = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h },
    isMobile: mobile && browser.browserType().name() !== 'firefox',
    hasTouch: mobile && browser.browserType().name() !== 'firefox',
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  });
  if (dark) await ctx.addInitScript(() => localStorage.setItem('theme', 'dark'));
  const page = await ctx.newPage();
  page.__errors = [];
  page.on('pageerror', (e) => page.__errors.push(String(e).slice(0, 160)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/reading-progress|status of (404|500)/.test(m.text())) page.__errors.push(m.text().slice(0, 160));
  });
  return page;
}

export async function open(page, path) {
  await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForTimeout(600);
}

/** Does this engine implement scroll/view timelines? */
export const engineSupport = (page) =>
  page.evaluate(() => ({
    view: CSS.supports('animation-timeline: view()'),
    scroll: CSS.supports('animation-timeline: scroll()'),
    viewTransition: typeof document.startViewTransition === 'function',
  }));

const settle = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

/**
 * Scroll to each y and read computed style props of the first element matching `selector`.
 * Returns [{ y, rectTop, <prop>: value … }]. Use it to assert a scrub is monotonic and
 * lands on its final state.
 */
export async function scrubSamples(page, selector, props, positions) {
  const out = [];
  for (const y of positions) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await settle(page);
    out.push(
      await page.evaluate(
        ({ selector, props }) => {
          const el = document.querySelector(selector);
          if (!el) return { missing: true };
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          const row = { rectTop: Math.round(r.top) };
          for (const p of props) row[p] = cs.getPropertyValue(p);
          return row;
        },
        { selector, props },
      ).then((row) => ({ y, ...row })),
    );
  }
  return out;
}

/** Parse the translate/scale out of a computed `matrix(...)` string: { tx, ty, sx }. */
export const parseMatrix = (m) => {
  if (!m || m === 'none') return { tx: 0, ty: 0, sx: 1, sy: 1 };
  const v = m.match(/matrix\(([^)]+)\)/)?.[1].split(',').map(Number);
  if (!v) return { tx: 0, ty: 0, sx: 1, sy: 1 };
  return { sx: v[0], sy: v[3], tx: v[4], ty: v[5] };
};

/** Max horizontal overflow seen while scrolling the whole page in `step`px increments. */
export async function overflowSweep(page, step = 120) {
  return page.evaluate(async (step) => {
    const doc = document.documentElement;
    let worst = 0;
    const max = doc.scrollHeight - innerHeight;
    for (let y = 0; y <= max; y += step) {
      scrollTo(0, y);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      worst = Math.max(worst, doc.scrollWidth - doc.clientWidth);
    }
    scrollTo(0, 0);
    return worst;
  }, step);
}

/**
 * Sweep the page and, at every stop, check that anything marked as motion that sits in the
 * middle band of the viewport is fully presented (opacity 1, no leftover translate).
 * Opt out per element with `data-motion-live` (parallax, dimmed plates).
 * Returns the violations; an empty array means nothing is stuck hidden or displaced.
 */
export async function settledSweep(page, { step = 140, selector = '[data-reveal], [class*="rb-scrub-"], .rb-statement__text' } = {}) {
  return page.evaluate(
    async ({ step, selector }) => {
      const bad = [];
      const doc = document.documentElement;
      const max = doc.scrollHeight - innerHeight;
      for (let y = 0; y <= max; y += step) {
        scrollTo(0, y);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        // Judge the resting state: let running CSS transitions (reveal-once) finish first.
        // Scroll-linked animations never "finish", so only transitions are awaited.
        const running = document.getAnimations().filter((a) => a.constructor.name === 'CSSTransition');
        await Promise.race([
          Promise.allSettled(running.map((a) => a.finished)),
          new Promise((r) => setTimeout(r, 1500)),
        ]);
        for (const el of document.querySelectorAll(selector)) {
          if (el.closest('[data-motion-live]') || el.hasAttribute('data-motion-live')) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const mid = r.top + r.height / 2;
          if (mid < innerHeight * 0.3 || mid > innerHeight * 0.7) continue;
          const cs = getComputedStyle(el);
          const t = cs.transform === 'none' ? [1, 0, 0, 1, 0, 0] : cs.transform.match(/matrix\(([^)]+)\)/)?.[1].split(',').map(Number) ?? [1, 0, 0, 1, 0, 0];
          const displaced = Math.abs(t[4]) > 1 || Math.abs(t[5]) > 1 || Math.abs(t[0] - 1) > 0.02;
          const hidden = Number(cs.opacity) < 0.98;
          if (hidden || displaced) {
            bad.push({ y, el: `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)}`, opacity: cs.opacity, transform: cs.transform });
          }
        }
      }
      scrollTo(0, 0);
      return bad.slice(0, 12);
    },
    { step, selector },
  );
}

/** Counts of the one-shot reveal states. */
export const revealState = (page) =>
  page.evaluate(() => ({
    reveal: document.querySelectorAll('[data-reveal]').length,
    armed: document.querySelectorAll('[data-armed]:not([data-revealed])').length,
    revealed: document.querySelectorAll('[data-revealed]').length,
  }));
