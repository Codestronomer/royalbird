'use client';

import { useEffect } from 'react';
import Link from 'next/link';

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
    <main id="main-content">
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">Error</p>
          <h1 className="lab-display v2-h2">Something went wrong</h1>
          <p className="v2-lede">We couldn&apos;t load this page. Please try again.</p>
          <div className="lab-cta-row">
            <button type="button" onClick={reset} className="lab-btn lab-btn-accent">
              Try again
            </button>
            <Link href="/" className="lab-btn lab-btn-ghost">
              Back to the front page
            </Link>
          </div>
        </div>
      </header>
    </main>
  );
}
