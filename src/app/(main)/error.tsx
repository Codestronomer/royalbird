'use client';

import { useEffect } from 'react';
import Link from 'next/link';

/**
 * Route error boundary, rendered inside the site shell (direction.md §7.18).
 * The shell already provides `#main-content`, so this is a plain section.
 */
export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error:', error);
  }, [error]);

  return (
    <section className="rb-section rb-system">
      <div className="rb-wrap">
        <p className="rb-kicker rb-label">Error</p>
        <h1 className="rb-display-l">Something went wrong</h1>
        <p className="rb-body-l rb-system__lede">We couldn&apos;t load this page. Please try again.</p>
        <div className="rb-system__actions">
          <button type="button" onClick={reset} className="rb-btn rb-btn--primary">
            Try again
          </button>
          <Link href="/" className="rb-btn rb-btn--secondary">
            Back to the front page
          </Link>
        </div>
      </div>
    </section>
  );
}
