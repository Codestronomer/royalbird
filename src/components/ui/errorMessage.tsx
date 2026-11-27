interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <main id="main-content">
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">Error</p>
          <h1 className="lab-display v2-h2">Something went wrong</h1>
          <p className="v2-lede">{message}</p>
          {onRetry && (
            <div className="lab-cta-row">
              <button type="button" onClick={onRetry} className="lab-btn lab-btn-accent">
                Try again
              </button>
            </div>
          )}
        </div>
      </header>
    </main>
  );
}
