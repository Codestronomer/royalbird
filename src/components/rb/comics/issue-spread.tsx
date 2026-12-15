import ContentActions from '~/components/content/contentActions';
import ReadGate from '~/components/comic/readGate';
import Cover from '~/components/rb/cover';
import Credits from '~/components/rb/credits';
import ShareButton from '~/components/rb/share-button';
import type { IssueView, SeriesView } from '~/lib/catalogue';
import { formatDateLong, formatPages, joinMeta } from '~/lib/editorial';

/**
 * The issue spread (§8.3): cover in the first five columns, the text in
 * columns 7–12. ReadGate renders the page's one primary button.
 */
export default function IssueSpread({ issue, series }: { issue: IssueView; series: SeriesView }) {
  const issueCount = series.issues.length;
  const kicker = joinMeta([
    issueCount > 1 ? `${issue.noLabel} of ${String(issueCount).padStart(2, '0')}` : issue.noLabel,
    issue.genres[0] ?? series.genres[0],
    issue.ageLabel,
  ]);
  const specs = joinMeta([formatPages(issue.pages), issue.readTime, formatDateLong(issue.publishedAt)]);

  return (
    <section className="rb-issue-spread" aria-labelledby="issue-title">
      <div className="rb-wrap rb-cols rb-issue-grid">
        <div className="rb-issue-cover">
          <Cover
            src={issue.coverImage}
            alt={`Cover of ${issue.title}`}
            fallbackTitle={issue.title}
            size="l"
            sizes="(max-width: 899px) 72vw, (max-width: 1320px) 36vw, 460px"
            priority
          />
        </div>

        <div className="rb-issue-body">
          <p className="rb-label rb-issue-kicker">{kicker}</p>
          <h1 id="issue-title" className="rb-display-l rb-issue-title">
            {series.title}{' '}
            <span className="rb-display-m rb-numeral rb-issue-title__no">{issue.noLabel}</span>
          </h1>
          {series.logline ? <p className="rb-deck rb-issue-logline">{series.logline}</p> : null}
          {issue.synopsis ? (
            <div className="rb-prose rb-dropcap rb-issue-synopsis">
              <p>{issue.synopsis}</p>
            </div>
          ) : null}
          <Credits credits={issue.credits} className="rb-issue-credits" />
          {specs ? <p className="rb-small rb-muted rb-num rb-issue-specs">{specs}</p> : null}
          <div className="rb-issue-actions">
            <ReadGate
              slug={issue.slug}
              issueNumber={issue.issueNumber}
              issueCount={issueCount}
              initialStatus={issue.processingStatus}
              initialTotal={issue.pagesTotal}
              initialProcessed={issue.pagesProcessed}
              comicId={issue.id}
              noLabel={issue.noLabel}
              sticky
            />
            <ContentActions
              contentType="comic"
              contentId={issue.id}
              slug={issue.slug}
              initialLikes={issue.likes ?? 0}
              variant="compact"
            />
            <ShareButton url={`/comics/${issue.slug}`} title={issue.title} text={series.logline} />
          </div>
        </div>
      </div>
    </section>
  );
}
