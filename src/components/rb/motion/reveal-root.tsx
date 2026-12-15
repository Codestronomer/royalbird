'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * One-shot reveal engine (plans/README.md §5). Mounted once in RbShell.
 *
 * Elements marked `data-reveal`, and the direct children of `[data-reveal-stagger]`,
 * are revealed once as they enter the viewport. The rules that keep it safe:
 *   - Content is visible until this runs; no JS, no IntersectionObserver or reduced
 *     motion all leave it visible (CSS only hides elements this component armed).
 *   - An element already on screen, or scrolled past, is never hidden.
 *   - Elements added later (client fetches, route changes) are picked up.
 */

type Tier = 'default' | 's';

/** Shrinking gaps, not a metronome (choreograph: uniform stagger is forbidden). Index is capped at 5. */
const STAGGER: Record<Tier, { delay: readonly number[]; rise: readonly number[] }> = {
  default: { delay: [0, 60, 110, 150, 180, 200], rise: [16, 12, 10, 10, 8, 8] },
  s: { delay: [0, 40, 70, 90, 105, 115], rise: [8, 8, 6, 6, 6, 6] },
};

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

    const arm = (el: HTMLElement) => {
      if (el.hasAttribute('data-armed') || el.hasAttribute('data-revealed')) return;
      // On screen, or already scrolled past: show it as it is. Never hide what the reader can see.
      if (el.getBoundingClientRect().top < window.innerHeight * 0.98) {
        el.setAttribute('data-revealed', '');
        return;
      }
      el.setAttribute('data-armed', '');
      io.observe(el);
    };

    const scan = () => {
      root.querySelectorAll<HTMLElement>('[data-reveal-stagger]').forEach((container) => {
        const tier: Tier = container.getAttribute('data-reveal-size') === 's' ? 's' : 'default';
        const start = Number.parseInt(container.getAttribute('data-reveal-stagger') ?? '', 10) || 0;
        Array.from(container.children).forEach((child, position) => {
          if (!(child instanceof HTMLElement)) return;
          if (child.hasAttribute('data-armed') || child.hasAttribute('data-revealed')) return;
          if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', 'rise');
          const index = Math.min(start + position, 5);
          if (!child.style.getPropertyValue('--rb-delay')) {
            child.style.setProperty('--rb-delay', `${STAGGER[tier].delay[index] ?? 0}ms`);
          }
          if (!child.style.getPropertyValue('--rb-y')) {
            child.style.setProperty('--rb-y', `${STAGGER[tier].rise[index] ?? 8}px`);
          }
          arm(child);
        });
      });
      root.querySelectorAll<HTMLElement>('[data-reveal]').forEach(arm);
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
