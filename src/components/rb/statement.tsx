import Link from 'next/link';

interface StatementProps {
  /** One sentence, ~20 characters per line at display size. */
  children: React.ReactNode;
  /** Small label under the sentence, e.g. "Royal Bird Studios". */
  attribution?: string;
  href?: string;
  linkLabel?: string;
}

/**
 * The Royal statement (§7.10): one sentence on the royal ground. At most one
 * per page, and never next to a Night section (§6.3).
 */
export default function Statement({ children, attribution, href, linkLabel }: StatementProps) {
  return (
    <section className="rb-section rb-ground-royal rb-statement" aria-label="Statement">
      <div className="rb-wrap">
        <p className="rb-statement__text rb-display-l">{children}</p>
        {(Boolean(attribution) || Boolean(href)) && (
          <div
            className="rb-statement__foot"
            data-reveal="fade"
            style={{ '--rb-delay': '120ms' } as React.CSSProperties}
          >
            {attribution ? <span className="rb-label">{attribution}</span> : null}
            {href && linkLabel ? (
              <Link href={href} className="rb-link">
                {linkLabel}
              </Link>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
