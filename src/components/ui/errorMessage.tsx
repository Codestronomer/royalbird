import Link from 'next/link';

interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

/**
 * Inline error state for pages that load their own data. Same treatment as the
 * route error page (§7.18); the shell provides `#main-content`, so this is a
 * plain section. Keeps the `message` / `onRetry` contract.
 */
export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <section className="rb-section rb-system">
      <div className="rb-wrap">
        <p className="rb-kicker rb-label">Error</p>
        <h1 className="rb-display-l">Something went wrong</h1>
        <p className="rb-body-l rb-system__lede">{message}</p>
        {onRetry && (
          <div className="rb-system__actions">
            <button type="button" onClick={onRetry} className="rb-btn rb-btn--primary">
              Try again
            </button>
            <Link href="/" className="rb-btn rb-btn--secondary">
              Back to the front page
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
