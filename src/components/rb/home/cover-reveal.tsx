'use client';

import { useCallback, useEffect, useRef, type ReactNode } from 'react';

const SEEN_KEY = 'rb-cover-story-seen';
const MARKER_CLASS = 'rb-reveal-play';

/**
 * Runs before first paint on a full page load (the script tag is parsed with
 * the markup, while the stylesheet in <head> is already loaded). If this is the
 * first cover-story view of the session and motion is allowed, it records the
 * visit and marks <html> so CSS starts the reveal without a flash of content.
 * With JavaScript disabled nothing runs and the cover story stays fully visible.
 */
const BOOT_SCRIPT = [
  '(function(){try{',
  'window.__rbCoverBooted=true;',
  `var k='${SEEN_KEY}';`,
  'if(sessionStorage.getItem(k))return;',
  "if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;",
  `sessionStorage.setItem(k,'1');`,
  `document.documentElement.classList.add('${MARKER_CLASS}');`,
  '}catch(e){}})();',
].join('');

type RevealWindow = Window & { __rbCoverBooted?: boolean };

/**
 * Cover-story reveal wrapper (direction.md §6.8). The server-rendered markup is
 * visible by default; the reveal only plays on the first view of the session.
 *  - Full page load: BOOT_SCRIPT adds `rb-reveal-play` to <html> before paint.
 *  - Client-side navigation: BOOT_SCRIPT did not run, so the ref callback arms
 *    the same marker during commit, before the browser paints the new page.
 * The marker is removed when the animation ends (or after a fallback timeout).
 */
export default function CoverReveal({ children, className }: { children: ReactNode; className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  const attach = useCallback((el: HTMLDivElement | null) => {
    hostRef.current = el;
    if (!el) return;
    if ((window as RevealWindow).__rbCoverBooted) return;
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      sessionStorage.setItem(SEEN_KEY, '1');
      document.documentElement.classList.add(MARKER_CLASS);
    } catch {
      // Storage blocked: show the cover story without the reveal.
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains(MARKER_CLASS)) return;
    const host = hostRef.current;
    const finish = () => root.classList.remove(MARKER_CLASS);
    const onAnimationEnd = (event: AnimationEvent) => {
      if (event.animationName === 'rb-clip-in') finish();
    };
    host?.addEventListener('animationend', onAnimationEnd);
    const timer = window.setTimeout(finish, 1500);
    return () => {
      host?.removeEventListener('animationend', onAnimationEnd);
      window.clearTimeout(timer);
      // React StrictMode re-runs effects on the same mounted node: keep the
      // reveal playing. A real unmount detaches the node first, so only then
      // is the marker cleared early.
      if (!host?.isConnected) finish();
    };
  }, []);

  return (
    <div ref={attach} className={['rb-cover-reveal', className].filter(Boolean).join(' ')}>
      {children}
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
    </div>
  );
}
