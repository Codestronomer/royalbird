'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Contents spy (plan 004, item 7). Watches the article's `h2[id]` headings
 * through a band near the top of the viewport and marks the matching sticky
 * contents link with `aria-current="location"`. The `<details>` disclosure
 * below 1200px is left alone: only the sticky margin list is updated.
 */
export default function ContentsSpy() {
  const pathname = usePathname();

  useEffect(() => {
    try {
      if (typeof IntersectionObserver === 'undefined') return;

      const links = new Map<string, HTMLAnchorElement>();
      document
        .querySelectorAll<HTMLAnchorElement>('.rb-article__margin .rb-toc__link')
        .forEach((link) => {
          const id = link.getAttribute('href')?.replace(/^#/, '');
          if (id) links.set(id, link);
        });
      if (links.size === 0) return;

      const headings = Array.from(
        document.querySelectorAll<HTMLHeadingElement>('.rb-article__col .rb-prose h2[id]'),
      ).filter((heading) => links.has(heading.id));
      if (headings.length === 0) return;

      const visible = new Set<string>();

      const setCurrent = (id: string | null) => {
        for (const [linkId, link] of links) {
          if (linkId === id) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        }
      };

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target.id);
            else visible.delete(entry.target.id);
          }

          let currentId: string | null = null;
          let top = Infinity;
          for (const heading of headings) {
            if (!visible.has(heading.id)) continue;
            const y = heading.getBoundingClientRect().top;
            if (y < top) {
              top = y;
              currentId = heading.id;
            }
          }

          if (currentId) {
            setCurrent(currentId);
            return;
          }

          // No heading in the reading band: above the first heading there is no
          // active section; otherwise hold the last heading that has passed the
          // top line (covers fast jumps and the end of the article).
          const first = headings[0];
          if (first && first.getBoundingClientRect().top > window.innerHeight * 0.4) {
            setCurrent(null);
            return;
          }
          let lastPassed: string | null = null;
          for (const heading of headings) {
            if (heading.getBoundingClientRect().top <= 80) lastPassed = heading.id;
          }
          if (lastPassed) setCurrent(lastPassed);
        },
        { rootMargin: '-80px 0px -60% 0px' },
      );

      headings.forEach((heading) => observer.observe(heading));
      return () => observer.disconnect();
    } catch {
      // Missing contents list or observer support: the page stays as it is.
    }
  }, [pathname]);

  return null;
}
