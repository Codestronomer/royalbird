'use client';

import { useEffect, useRef } from 'react';

/**
 * Reading-progress rule for articles (direction.md §7.1): a 2px violet rule
 * along the bottom edge of the masthead bar, driven by `transform: scaleX()`.
 * Scroll work is rAF-throttled on a passive listener; the rule is aria-hidden.
 */
export default function ReadingRule() {
  const ruleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ruleRef.current;
    if (!el) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      el.style.transform = `scaleX(${progress})`;
    };
    const schedule = () => {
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
