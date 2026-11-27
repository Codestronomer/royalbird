import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main-content">
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">Error 404</p>
          <h1 className="lab-display v2-h2">Page not found</h1>
          <p className="v2-lede">
            The page you&apos;re looking for isn&apos;t in our catalogue. It may have moved, or
            the link may be wrong.
          </p>
          <div className="lab-cta-row">
            <Link href="/comics" className="lab-btn lab-btn-accent">
              Browse the comics
            </Link>
            <Link href="/" className="lab-btn lab-btn-ghost">
              Back to the front page
            </Link>
          </div>
        </div>
      </header>
    </main>
  );
}
