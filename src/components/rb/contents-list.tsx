import Link from 'next/link';
import StatusLabel from '~/components/rb/status-label';
import type { IssueStatus } from '~/lib/catalogue';

export interface ContentsRow {
  slug: string;
  /** "RB 001" */
  catalogueLabel: string;
  /** "No. 01" */
  noLabel: string;
  /** Optional second line, e.g. a short logline. */
  subtitle?: string;
  /** "Dec 2025" */
  dateLabel?: string;
  status?: IssueStatus;
  /** Overrides the status text, e.g. "Spring 2027". */
  statusText?: string;
  /** Marks the issue the reader is already on: shows "You're here" and is not a link. */
  current?: boolean;
  /** Forthcoming rows have no page yet; omit the href to render a plain row. */
  href?: string;
}

/**
 * Issue contents list (§7.7): catalogue number · issue · date · status · arrow.
 * The whole row is one link target.
 */
export default function ContentsList({ rows, label = 'Issues' }: { rows: ContentsRow[]; label?: string }) {
  return (
    <ol className="rb-contents" aria-label={label}>
      {rows.map((row) => {
        const inner = (
          <>
            <span className="rb-contents__cat">{row.catalogueLabel}</span>
            <span className="rb-contents__name">
              {row.noLabel}
              {row.subtitle ? <small>{row.subtitle}</small> : null}
            </span>
            <span className="rb-contents__date">{row.dateLabel}</span>
            <span className="rb-contents__status">
              {row.current ? (
                <span className="rb-status">You&apos;re here</span>
              ) : row.status ? (
                <StatusLabel status={row.status} text={row.statusText} />
              ) : null}
            </span>
            <span className="rb-contents__arrow" aria-hidden="true">
              {row.href && !row.current ? '→' : ''}
            </span>
          </>
        );
        return (
          <li key={row.slug}>
            {row.href && !row.current ? (
              <Link href={row.href} className="rb-contents__row">
                {inner}
              </Link>
            ) : (
              <div className="rb-contents__row" aria-current={row.current ? 'page' : undefined}>
                {inner}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
