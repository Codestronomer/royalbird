'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * One-shot reveal engine (plans/README.md §5). Mounted once in RbShell.
 *
 * Elements marked `data-reveal`, and the direct children of `[data-reveal-stagger]`,
 * are revealed once as they enter the viewport. The rules that keep it safe:
 *   - Content is visible until this runs. Without JS or IntersectionObserver it stays
 *     visible; CSS only hides elements this component armed.
 *   - An element already on screen, or scrolled past, is never hidden.
 *   - Elements added later (client fetches, route changes) are picked up.
 *   - Server-rendered HTML inside a React Suspense boundary is never touched. React
 *     hydrates those boundaries after this effect runs, at a moment it does not expose,
 *     and changing their attributes first is a hydration mismatch. Content streamed
 *     behind a `loading.tsx` or a server `<Suspense>` therefore stays static.
 */

type Tier = 'default' | 's';

/** Shrinking gaps, not a metronome (choreograph: uniform stagger is forbidden). Index is capped at 5. */
const STAGGER: Record<Tier, { delay: readonly number[]; rise: readonly number[] }> = {
  default: { delay: [0, 60, 110, 150, 180, 200], rise: [16, 12, 10, 10, 8, 8] },
  s: { delay: [0, 40, 70, 90, 105, 115], rise: [8, 8, 6, 6, 6, 6] },
};

/**
 * React brackets each server-rendered Suspense boundary with comments, `<!--$-->` (or `$?`,
 * `$!`, `$~`) to `<!--/$-->`, and each Activity boundary with `<!--&-->` to `<!--/&-->`.
 * Is `el` between an open marker and its close, at any level up to <body>?
 */
function insideServerBoundary(el: Element): boolean {
  for (let node: Node | null = el; node && node !== document.body; node = node.parentNode) {
    let closes = 0;
    for (let sibling = node.previousSibling; sibling; sibling = sibling.previousSibling) {
      if (sibling.nodeType !== Node.COMMENT_NODE) continue;
      const data = (sibling as Comment).data;
      if (data === '/$' || data === '/&') closes += 1;
      else if (data === '&' || data.startsWith('$')) {
        if (closes === 0) return true;
        closes -= 1;
      }
    }
  }
  return false;
}

export default function RevealRoot() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.getElementById('main-content');
    if (!root || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-revealed', '');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.01 },
    );

    // Element -> may this component change its attributes? Position never changes, so cache it.
    const touchable = new WeakMap<Element, boolean>();
    let leftStatic = 0;
    const mayTouch = (el: Element) => {
      let ok = touchable.get(el);
      if (ok === undefined) {
        ok = !insideServerBoundary(el);
        touchable.set(el, ok);
        if (!ok) leftStatic += 1;
      }
      return ok;
    };

    const arm = (el: HTMLElement) => {
      if (el.hasAttribute('data-revealed') || !mayTouch(el)) return;
      // Armed by an earlier run of this effect (route change, Fast Refresh): observe it again.
      if (el.hasAttribute('data-armed')) {
        io.observe(el);
        return;
      }
      // On screen, or already scrolled past: show it as it is. Never hide what the reader can see.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        el.setAttribute('data-revealed', '');
        return;
      }
      el.setAttribute('data-armed', '');
      io.observe(el);
    };

    let warned = false;
    const scan = () => {
      root.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((container) => {
        if (!mayTouch(container)) return;
        const tier: Tier = container.getAttribute('data-reveal-size') === 's' ? 's' : 'default';
        const start = Number.parseInt(container.getAttribute('data-reveal-stagger') ?? '', 10) || 0;
        // Opt-in: shift the whole group so it can start inside the previous
        // beat's reveal (60% of its duration) instead of after it.
        const base = Number.parseInt(container.getAttribute('data-reveal-base') ?? '', 10) || 0;
        Array.from(container.children).forEach((child, position) => {
          if (!(child instanceof HTMLElement) || child.hasAttribute('data-revealed') || !mayTouch(child)) return;
          if (!child.hasAttribute('data-armed')) {
            if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', 'rise');
            const index = Math.min(start + position, 5);
            if (!child.style.getPropertyValue('--rb-delay')) {
              child.style.setProperty('--rb-delay', `${base + (STAGGER[tier].delay[index] ?? 0)}ms`);
            }
            if (!child.style.getPropertyValue('--rb-y')) {
              child.style.setProperty('--rb-y', `${STAGGER[tier].rise[index] ?? 8}px`);
            }
          }
          arm(child);
        });
      });
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(arm);

      if (process.env.NODE_ENV !== 'production' && leftStatic > 0 && !warned) {
        warned = true;
        console.warn(
          `RevealRoot: ${leftStatic} reveal target(s) sit inside a server-rendered Suspense boundary ` +
            '(a loading.tsx or <Suspense>) and stay static. See plans/README.md §5.',
        );
      }
    };

    let frame = 0;
    const schedule = () => {
      if (frame) return;
      // motion-audit-ignore: debounces DOM mutations into one scan per frame; not scroll-linked
      frame = requestAnimationFrame(() => {
        frame = 0;
        scan();
      });
    };

    scan();
    const mutations = new MutationObserver(schedule);
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}
