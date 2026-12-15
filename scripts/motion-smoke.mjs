#!/usr/bin/env node
/**
 * Motion smoke test: checks the motion contract (plans/README.md §5) on live pages.
 *
 *   node scripts/motion-smoke.mjs [--engine chromium|firefox|webkit|all] [--reduce] [--dark]
 *                                 [--widths 390,768,1440] [--fixture] [/path …]
 *
 * Per page and width it reports: scroll-timeline support, reveal state counts, elements
 * stuck hidden or displaced in the middle of the viewport (settledSweep), the worst
 * horizontal overflow seen while scrolling (overflowSweep) and console errors.
 * `--fixture` also injects a synthetic reveal/stagger block and asserts the contract itself.
 * Exit code 1 on any violation.
 */
import { launch, newPage, open, engineSupport, settledSweep, overflowSweep, revealState } from './motion-lib.mjs';

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(`--${name}`);
const opt = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1] : fallback;
};
const engines = opt('engine', 'chromium') === 'all' ? ['chromium', 'firefox', 'webkit'] : [opt('engine', 'chromium')];
const widths = opt('widths', '390,1440').split(',').map(Number);
const reduce = flag('reduce');
const dark = flag('dark');
const paths = argv.filter((a, i) => a.startsWith('/') && argv[i - 1] !== '--widths' && argv[i - 1] !== '--engine');
const pages = paths.length ? paths : ['/', '/about', '/comics'];

let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.log(`    FAIL ${msg}`);
};

async function fixtureCheck(page, w) {
  // Inject a spacer, a plain reveal, and a stagger list (default and size s) below the fold.
  await page.evaluate(() => {
    const host = document.createElement('section');
    host.id = 'motion-fixture';
    host.className = 'rb-section';
    host.innerHTML = `
      <div style="height:${innerHeight * 1.6}px"></div>
      <p id="fx-one" data-reveal>Single reveal</p>
      <p id="fx-fade" data-reveal="fade">Fade</p>
      <hr id="fx-rule" class="rb-oxford" data-reveal="rule" />
      <ul id="fx-list" data-reveal-stagger>${Array.from({ length: 8 }, (_, i) => `<li>Item ${i}</li>`).join('')}</ul>
      <ul id="fx-list-s" data-reveal-stagger="1" data-reveal-size="s">${Array.from({ length: 4 }, (_, i) => `<li>Row ${i}</li>`).join('')}</ul>
      <p id="fx-top" data-reveal style="position:absolute;top:0">Above the fold</p>`;
    document.getElementById('main-content').appendChild(host);
  });
  await page.waitForTimeout(250); // MutationObserver + rAF

  const before = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const state = (el) => ({ armed: el.hasAttribute('data-armed'), revealed: el.hasAttribute('data-revealed') });
    const delays = [...document.querySelectorAll('#fx-list > li')].map((l) => l.style.getPropertyValue('--rb-delay'));
    const delaysS = [...document.querySelectorAll('#fx-list-s > li')].map((l) => l.style.getPropertyValue('--rb-delay'));
    const rises = [...document.querySelectorAll('#fx-list > li')].map((l) => l.style.getPropertyValue('--rb-y'));
    const hidden = (el) => getComputedStyle(el).opacity;
    return {
      one: state(q('#fx-one')), top: state(q('#fx-top')), rule: state(q('#fx-rule')), delays, delaysS, rises,
      oneOpacity: hidden(q('#fx-one')), listItems: [...document.querySelectorAll('#fx-list > li')].map((l) => state(l)),
    };
  });
  if (!before.top.revealed || before.top.armed) fail('element above the fold was hidden');
  if (!reduce && (!before.one.armed || before.one.revealed)) fail('below-the-fold element was not armed');
  if (!reduce && Number(before.oneOpacity) > 0.01) fail(`armed element is not hidden (opacity ${before.oneOpacity})`);
  const wantDefault = ['0ms', '60ms', '110ms', '150ms', '180ms', '200ms', '200ms', '200ms'];
  const wantSmall = ['40ms', '70ms', '90ms', '105ms']; // stagger="1" starts one beat in
  if (JSON.stringify(before.delays) !== JSON.stringify(wantDefault)) fail(`stagger delays ${before.delays} ≠ ${wantDefault}`);
  if (JSON.stringify(before.delaysS) !== JSON.stringify(wantSmall)) fail(`size-s stagger delays ${before.delaysS} ≠ ${wantSmall}`);
  if (before.rises[0] !== '16px' || before.rises[5] !== '8px') fail(`stagger rise ${before.rises}`);

  // Scroll to it: everything reveals, once.
  await page.evaluate(() => document.getElementById('fx-one').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500);
  await page.evaluate(() => document.getElementById('fx-list-s').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(1200);
  const after = await page.evaluate(() => ({
    allRevealed: [...document.querySelectorAll('#motion-fixture [data-reveal], #fx-list > li, #fx-list-s > li')].every((e) => e.hasAttribute('data-revealed')),
    opacities: [...document.querySelectorAll('#fx-one, #fx-list > li:first-child, #fx-list-s > li:last-child')].map((e) => Number(getComputedStyle(e).opacity)),
  }));
  if (!after.allRevealed) fail('not every fixture element revealed after scrolling to it');
  if (after.opacities.some((o) => o < 0.98)) fail(`revealed elements not fully visible: ${after.opacities}`);

  // Scroll away and back: it must stay revealed (fire once).
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(200);
  const stays = await page.evaluate(() => document.querySelectorAll('#motion-fixture [data-armed]:not([data-revealed])').length);
  if (stays > 0) fail('revealed elements re-hid after scrolling away');
  await page.evaluate(() => document.getElementById('motion-fixture')?.remove());
  console.log(`    fixture: ok (w=${w})`);
}

for (const engine of engines) {
  let browser;
  try {
    browser = await launch(engine);
  } catch (e) {
    if (String(e).includes('ENGINE_UNAVAILABLE')) {
      console.log(`[${engine}] SKIPPED: ${String(e).split('ENGINE_UNAVAILABLE: ')[1]}`);
      continue;
    }
    throw e;
  }
  for (const w of widths) {
    for (const path of pages) {
      const page = await newPage(browser, { w, h: w < 600 ? 844 : 900, reduce, dark });
      try {
        await open(page, path);
        const support = await engineSupport(page);
        const settled = await settledSweep(page);
        const overflow = await overflowSweep(page);
        const state = await revealState(page);
        console.log(`[${engine} ${w}px${reduce ? ' reduce' : ''}${dark ? ' dark' : ''}] ${path}  view=${support.view} reveal=${state.reveal} armed=${state.armed} revealed=${state.revealed} overflow=${overflow} stuck=${settled.length}`);
        if (settled.length) fail(`stuck/displaced: ${JSON.stringify(settled.slice(0, 3))}`);
        if (overflow > 0) fail(`horizontal overflow ${overflow}px`);
        if (page.__errors.length) fail(`console: ${JSON.stringify(page.__errors.slice(0, 2))}`);
        if (flag('fixture') && path === pages[0]) await fixtureCheck(page, w);
      } catch (e) {
        fail(`${path}: ${String(e).slice(0, 140)}`);
      }
      await page.context().close();
    }
  }
  await browser.close();
}
console.log(failures ? `\nmotion-smoke: ${failures} failure(s)` : '\nmotion-smoke: ALL CLEAR');
process.exit(failures ? 1 : 0);
