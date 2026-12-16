import Link from 'next/link';
import type { IssueView } from '~/lib/catalogue';
import { formatDateCompact, formatPages } from '~/lib/editorial';

/**
 * Every issue, ascending by catalogue number (§8.2). A real table: catalogue,
 * issue (the row header, linked to the issue page), date published, pages.
 * Below 600px each row stacks, keeping the same cell content.
 */
export default function IssuesIndex({ issues }: { issues: IssueView[] }) {
  if (issues.length === 0) return null;

  return (
    <section className="rb-cat-index" aria-labelledby="every-issue-title">
      <div className="rb-wrap rb-cols rb-cat-index__inner">
        <hr data-reveal="rule" className="rb-oxford rb-cat-rule" />
        <div data-reveal className="rb-cat-index__head">
          <p className="rb-label">Index</p>
          <h2 id="every-issue-title" className="rb-heading rb-cat-index__title">
            Every issue
          </h2>
        </div>
        <div className="rb-cat-index__table">
          <table className="rb-index" role="table">
            <caption className="rb-sr">Every issue</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader" className="rb-index__cat">
                  Catalogue
                </th>
                <th scope="col" role="columnheader" className="rb-index__issue">
                  Issue
                </th>
                <th scope="col" role="columnheader" className="rb-index__date">
                  Published
                </th>
                <th scope="col" role="columnheader" className="rb-index__pages">
                  Pages
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup" data-reveal-stagger="" data-reveal-size="s">
              {issues.map((issue) => {
                const date = formatDateCompact(issue.publishedAt);
                const pages = formatPages(issue.pages);
                return (
                  <tr key={issue.slug} role="row">
                    <td role="cell" className="rb-index__cat rb-label rb-numeral rb-num">
                      {issue.catalogueLabel}
                    </td>
                    <th scope="row" role="rowheader" className="rb-index__issue">
                      <Link href={`/comics/${issue.slug}`} className="rb-index__link">
                        {issue.title}
                      </Link>
                    </th>
                    <td role="cell" className="rb-index__date rb-small rb-muted rb-num">
                      {date || '–'}
                    </td>
                    <td role="cell" className="rb-index__pages rb-small rb-muted rb-num">
                      {pages || '–'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
