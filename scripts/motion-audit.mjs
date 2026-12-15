#!/usr/bin/env node
/**
 * Motion audit — static checks for the rules in the animation standards
 * (review-animations/STANDARDS.md). Mechanical only: it catches what a regex
 * can catch. It does not replace looking at the motion.
 *
 *   node scripts/motion-audit.mjs                 # audit the Edition files
 *   node scripts/motion-audit.mjs src/styles/rb/home.css src/components/rb/home
 *   node scripts/motion-audit.mjs --strict        # warnings fail too
 *
 * Exit code 1 when any ERROR is found (or any WARN with --strict).
 * Suppress a deliberate exception with a comment on the same or previous line:
 *   /* motion-audit-ignore: <reason> *​/
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const DEFAULTS = [
  'src/styles/rb',
  'src/components/rb',
  'src/components/comic/readGate.tsx',
  'src/components/comic/imageComicReader.tsx',
  'src/components/comic/processingNotice.tsx',
  'src/hooks',
];
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const targets = args.filter((a) => !a.startsWith('--'));

const LAYOUT_PROPS = new Set([
  'width', 'height', 'min-width', 'min-height', 'max-width', 'max-height', 'top', 'left', 'right', 'bottom',
  'margin', 'margin-top', 'margin-right', 'margin-bottom', 'margin-left', 'padding', 'padding-top',
  'padding-right', 'padding-bottom', 'padding-left', 'inset', 'gap', 'row-gap', 'column-gap', 'flex-basis',
  'font-size', 'letter-spacing', 'line-height', 'border-width',
]);
const LAYOUT_WORDS = /(?<![\w-])(width|height|min-width|min-height|max-width|max-height|top|left|right|bottom|margin(?:-[a-z]+)?|padding(?:-[a-z]+)?|inset|gap|flex-basis|font-size|letter-spacing|line-height|border-width)(?![\w-])/;
const PAINT_PROPS = new Set(['box-shadow', 'border-radius', 'background-position', 'background', 'filter']);
const MOTION_PROPS = /^(transform|translate|scale|rotate|animation|animation-name)$/;

const findings = [];
const add = (file, line, level, rule, msg) => findings.push({ file, line, level, rule, msg });

function walk(p, out = []) {
  const s = statSync(p);
  if (s.isDirectory()) {
    for (const e of readdirSync(p)) walk(join(p, e), out);
  } else if (/\.(css|tsx?|mjs)$/.test(p) && !/\.test\.|\.spec\./.test(p)) {
    out.push(p);
  }
  return out;
}

const files = (targets.length ? targets : DEFAULTS)
  .map((t) => resolve(ROOT, t))
  .flatMap((p) => {
    try {
      return walk(p);
    } catch {
      return [];
    }
  });

function lineOf(text, index) {
  let n = 1;
  for (let i = 0; i < index; i++) if (text.charCodeAt(i) === 10) n++;
  return n;
}

function ignored(lines, line) {
  const here = lines[line - 1] ?? '';
  const prev = lines[line - 2] ?? '';
  return /motion-audit-ignore/.test(here) || /motion-audit-ignore/.test(prev);
}

/* ---- CSS ------------------------------------------------------------------ */

function auditCss(file, raw) {
  const rawLines = raw.split('\n');
  // Blank out comments but keep newlines so line numbers survive.
  const text = raw.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  const stack = [];
  let buf = '';
  let bufStart = 0;

  const flush = (endIndex) => {
    const decl = buf.trim();
    buf = '';
    if (!decl || !decl.includes(':')) return;
    const colon = decl.indexOf(':');
    const prop = decl.slice(0, colon).trim().toLowerCase();
    const value = decl.slice(colon + 1).trim();
    if (prop.startsWith('--')) return;
    const line = lineOf(text, bufStart + (buf.length ? 0 : text.slice(bufStart, endIndex).search(/\S/)));
    if (ignored(rawLines, line)) return;

    const inKeyframes = stack.some((h) => /^@keyframes/.test(h));
    const inSupportsTimeline = stack.some((h) => /^@supports[^{]*animation-timeline/.test(h));
    const inHoverGate = stack.some((h) => /hover:\s*hover/.test(h));
    const selector = [...stack].reverse().find((h) => !h.startsWith('@')) ?? '';
    const isTransitionProp = prop === 'transition' || prop === 'transition-property';
    const isAnimProp = prop === 'animation' || prop === 'animation-name';

    if (isTransitionProp && /(^|[\s,])all(?=[\s,;]|$)/.test(value)) {
      add(file, line, 'ERROR', 'transition-all', `\`${prop}: ${value}\` animates unintended properties; name them.`);
    }
    if (/scale\(\s*0\s*[,)]/.test(value) || /scale:\s*0(\s|$)/.test(`${prop}: ${value}`)) {
      add(file, line, 'ERROR', 'scale-zero', 'Never animate from scale(0); start at 0.9–0.97 with opacity.');
    }
    if (
      (isTransitionProp || isAnimProp || prop.endsWith('timing-function')) &&
      /(?<![\w-])ease-in(?![\w-])/.test(value)
    ) {
      add(file, line, 'ERROR', 'ease-in', '`ease-in` delays the moment the user watches most; use ease-out or a custom curve.');
    }
    if ((isTransitionProp || isAnimProp) && /(?<![\w-(])(ease-out|ease-in-out)(?![\w-])/.test(value)) {
      add(file, line, 'WARN', 'builtin-easing', 'Built-in easing keyword; prefer the --rb-ease-* tokens (custom curves).');
    }
    if (isTransitionProp && LAYOUT_WORDS.test(value)) {
      add(file, line, 'ERROR', 'layout-transition', `Transition of a layout property: ${value}`);
    }
    if (inKeyframes && LAYOUT_PROPS.has(prop)) {
      add(file, line, 'ERROR', 'layout-keyframe', `Keyframe animates layout property \`${prop}\`.`);
    }
    if (inKeyframes && PAINT_PROPS.has(prop)) {
      add(file, line, 'WARN', 'paint-keyframe', `Keyframe animates \`${prop}\` (paint, not compositor). Justify with motion-audit-ignore.`);
    }
    if (isTransitionProp && /box-shadow|border-radius/.test(value)) {
      add(file, line, 'WARN', 'paint-transition', `Transition of a paint property: ${value}`);
    }
    if (prop === 'animation-timeline' && !inSupportsTimeline) {
      add(
        file,
        line,
        'ERROR',
        'unguarded-timeline',
        '`animation-timeline` must sit inside `@supports (animation-timeline: …)`; elsewhere the animation would run on the clock.',
      );
    }
    if (prop === 'will-change') {
      add(file, line, 'WARN', 'will-change', '`will-change` only after a measured shift or dropped frame, on the animating element.');
    }
    const blur = /blur\(\s*(\d+(?:\.\d+)?)px/.exec(value);
    if (blur && Number(blur[1]) > 20) {
      add(file, line, 'ERROR', 'heavy-blur', `blur(${blur[1]}px) exceeds the 20px ceiling.`);
    }
    if ((isTransitionProp || isAnimProp) && !/animation-range/.test(prop)) {
      for (const m of value.matchAll(/(?<![\w.-])(\d*\.?\d+)(ms|s)(?![\w-])/g)) {
        const ms = m[2] === 's' ? Number(m[1]) * 1000 : Number(m[1]);
        if (ms > 1200) add(file, line, 'ERROR', 'long-duration', `${m[0]} is longer than any editorial moment needs.`);
        else if (ms > 700) add(file, line, 'WARN', 'long-duration', `${m[0]}: confirm this is a rare/marketing moment.`);
      }
    }
    if (/:hover/.test(selector) && !inHoverGate && (MOTION_PROPS.test(prop) || isTransitionProp)) {
      add(file, line, 'WARN', 'ungated-hover', `Hover motion on \`${selector}\` outside @media (hover: hover) and (pointer: fine).`);
    }
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') {
      stack.push(buf.trim());
      buf = '';
      bufStart = i + 1;
    } else if (ch === '}') {
      flush(i);
      stack.pop();
      bufStart = i + 1;
    } else if (ch === ';') {
      flush(i);
      bufStart = i + 1;
    } else {
      if (!buf.trim()) bufStart = i;
      buf += ch;
    }
  }
}

/* ---- TS / TSX ---------------------------------------------------------------- */

function auditScript(file, raw) {
  const lines = raw.split('\n');
  const hasScrollWork = /addEventListener\(\s*['"](scroll|pointermove|touchmove)['"]/.test(raw);
  lines.forEach((l, idx) => {
    const line = idx + 1;
    if (ignored(lines, line)) return;
    if (/transition:\s*['"`]?all\b/.test(l) || /transition:\s*'all/.test(l)) {
      add(file, line, 'ERROR', 'transition-all', 'Inline `transition: all`.');
    }
    if (/scale\(\s*0\s*[,)]/.test(l)) add(file, line, 'ERROR', 'scale-zero', 'scale(0) in script.');
    if (/addEventListener\(\s*['"]scroll['"]/.test(l)) {
      const call = lines.slice(idx, idx + 4).join(' ');
      if (!/passive/.test(call)) add(file, line, 'ERROR', 'scroll-not-passive', 'Scroll listener without { passive: true }.');
    }
    if (/requestAnimationFrame/.test(l) && /scroll/.test(raw)) {
      add(file, line, 'WARN', 'scroll-raf', 'Scroll-linked rAF work runs on the main thread; prefer a CSS scroll/view timeline (with a fallback).');
    }
    if (hasScrollWork && /style\.setProperty\(\s*['"]--/.test(l)) {
      add(file, line, 'WARN', 'var-in-scroll', 'CSS variable written from a scroll/pointer handler (style recalc on all descendants); set transform on the element.');
    }
    if (/will-change/.test(l)) add(file, line, 'WARN', 'will-change', '`will-change` needs a measured reason.');
  });
}

for (const file of files) {
  const raw = readFileSync(file, 'utf8');
  const rel = relative(ROOT, file);
  if (file.endsWith('.css')) auditCss(rel, raw);
  else auditScript(rel, raw);
}

const errors = findings.filter((f) => f.level === 'ERROR');
const warns = findings.filter((f) => f.level === 'WARN');
const byFile = new Map();
for (const f of findings) byFile.set(f.file, [...(byFile.get(f.file) ?? []), f]);
for (const [file, list] of byFile) {
  console.log(`\n${file}`);
  for (const f of list.sort((a, b) => a.line - b.line)) {
    console.log(`  ${f.level.padEnd(5)} ${String(f.line).padStart(4)}  ${f.rule.padEnd(18)} ${f.msg}`);
  }
}
console.log(`\nmotion-audit: ${files.length} files, ${errors.length} error(s), ${warns.length} warning(s)`);
process.exit(errors.length > 0 || (strict && warns.length > 0) ? 1 : 0);
