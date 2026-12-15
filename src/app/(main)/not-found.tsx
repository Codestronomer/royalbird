import Link from 'next/link';

/**
 * 404 page, rendered inside the site shell (direction.md §7.18, §8.9).
 * The shell already provides `#main-content`, so this is a plain section.
 */
export default function NotFound() {
  return (
    <section className="rb-section rb-system">
      <div className="rb-wrap">
        <p className="rb-kicker rb-label">Error 404</p>
        <h1 className="rb-display-l">Page not found</h1>
        <p className="rb-body-l rb-system__lede">
          The page you&apos;re looking for isn&apos;t in the catalogue. It may have moved, or the
          link may be wrong.
        </p>
        <div className="rb-system__actions">
          <Link href="/comics" className="rb-btn rb-btn--primary">
            Browse the comics
          </Link>
          <Link href="/" className="rb-btn rb-btn--secondary">
            Back to the front page
          </Link>
        </div>
      </div>
    </section>
  );
}
