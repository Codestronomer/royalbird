import ContentsList, { type ContentsRow } from '~/components/rb/contents-list';
import type { IssueView } from '~/lib/catalogue';
import { formatDateCompact } from '~/lib/editorial';

/**
 * The series' issues as a contents list (§7.7, §8.3), with the current issue
 * marked "You're here". Only shown when the series has more than one issue.
 */
export default function InThisSeries({ issues, currentSlug }: { issues: IssueView[]; currentSlug: string }) {
  if (issues.length < 2) return null;

  const rows: ContentsRow[] = issues.map((issue) => ({
    slug: issue.slug,
    catalogueLabel: issue.catalogueLabel,
    noLabel: issue.noLabel,
    dateLabel: formatDateCompact(issue.publishedAt),
    status: issue.status,
    current: issue.slug === currentSlug,
    href: `/comics/${issue.slug}`,
  }));

  return (
    <section className="rb-cols rb-issue-sub rb-in-series" aria-labelledby="in-this-series-title">
      <h2 id="in-this-series-title" className="rb-label rb-issue-sub__label">
        In this series
      </h2>
      <div className="rb-issue-sub__body">
        <ContentsList rows={rows} label="Issues in this series" reveal />
      </div>
    </section>
  );
}
