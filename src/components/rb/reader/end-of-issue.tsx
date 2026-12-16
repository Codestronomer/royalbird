'use client';

import Link from 'next/link';
import Cover from '~/components/rb/cover';
import Dispatch from '~/components/rb/dispatch';
import { formatIssueNo } from '~/lib/editorial';

interface NextIssue {
  slug: string;
  issueNumber?: number;
  coverImage?: string;
}

interface EndOfIssueProps {
  seriesTitle: string;
  issueNumber: number;
  /** The series page slug (an issue slug also resolves, but use the title slug). */
  seriesSlug: string;
  /** The next issue in the series, when one exists. */
  nextIssue?: NextIssue;
}

/**
 * End-of-issue screen (§7.17). Rendered by the reader after the last page:
 * the next issue's cover and a primary continue action, or — at the end of a
 * run — The Dispatch signup.
 */
export default function EndOfIssue({
  seriesTitle,
  issueNumber,
  seriesSlug,
  nextIssue,
}: EndOfIssueProps) {
  const issueLabel = `${seriesTitle} · ${formatIssueNo(issueNumber)}`;
  const nextLabel = nextIssue?.issueNumber != null ? formatIssueNo(nextIssue.issueNumber) : '';

  return (
    <div className="rb-ground-night rb-eoi">
      <p className="rb-label">End of {issueLabel}</p>

      {nextIssue ? (
        <>
          <Cover
            src={nextIssue.coverImage}
            alt={`Cover of ${seriesTitle} · ${nextLabel}`}
            fallbackTitle={`${seriesTitle} · ${nextLabel}`}
            size="m"
            sizes="(max-width: 899px) 45vw, 220px"
            href={`/comics/${nextIssue.slug}`}
            linkLabel={`${seriesTitle} · ${nextLabel}`}
            tone="dark"
          />
          <div className="rb-eoi__actions">
            <Link href={`/comics/${nextIssue.slug}/read`} className="rb-btn rb-btn--primary">
              Continue to {nextLabel}
            </Link>
            <Link href={`/comics/${seriesSlug}`} className="rb-btn rb-btn--secondary">
              Back to the series
            </Link>
          </div>
        </>
      ) : (
        <>
          {/* TODO(owner): swap in the real next-issue title once a forthcoming
              issue is announced in the catalogue. */}
          <p className="rb-body">The next issue is in the works.</p>
          <div className="rb-eoi__dispatch">
            <Dispatch variant="compact" />
          </div>
          <div className="rb-eoi__actions">
            <Link href={`/comics/${seriesSlug}`} className="rb-btn rb-btn--secondary">
              Back to the series
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
