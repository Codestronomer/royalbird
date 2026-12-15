'use client';

import { useEffect, useRef } from 'react';

/**
 * Reading-progress rule for articles (direction.md §7.1): a 2px violet rule
 * along the bottom edge of the masthead bar, driven by `transform: scaleX()`.
 * When the browser implements CSS scroll timelines the fill runs on the
 * compositor (`data-driven="css"`, set once, no listeners); otherwise a
 * passive scroll listener with rAF-throttled writes is the fallback. The rule
 * is aria-hidden.
 */
export default function ReadingRule() {
  const ruleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ruleRef.current;
    if (!el) return;

    // Compositor path: shell.css animates the rule on a scroll(root block)
    // timeline. The JS fallback below never runs, so there is no conflict with
    // the inline transform it would write (an animation outranks it anyway).
    if (
      typeof CSS !== 'undefined' &&
      CSS.supports('animation-timeline: scroll()') &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      el.setAttribute('data-driven', 'css');
      return;
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
      // motion-audit-ignore: fallback only, for engines without scroll timelines
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ruleRef} className="rb-reading-rule" aria-hidden="true" />;
}
