import Link from 'next/link';
import Cover from '~/components/rb/cover';
import Credits from '~/components/rb/credits';
import StatusLabel from '~/components/rb/status-label';
import type { SeriesView } from '~/lib/catalogue';
import { formatDateCompact, joinMeta } from '~/lib/editorial';

interface CatalogueSeriesProps {
  series: SeriesView;
  /** Mirrors the spread: recto on the left, verso on the right. */
  flip?: boolean;
  /** The first series opens with an Oxford rule; the rest get a hairline. */
  first?: boolean;
}

const SERIES_STATUS: Record<SeriesView['status'], string> = {
  ongoing: 'Ongoing',
  complete: 'Complete',
};

/**
 * One series in the catalogue (§8.2, §7.6): a split spread with the type on
 * the verso and every issue cover, in reading order, on the recto.
 */
export default function CatalogueSeries({ series, flip = false, first = false }: CatalogueSeriesProps) {
  const firstIssue = series.first;
  const labelRow = joinMeta(['Series', series.catalogueRange, series.genres[0], SERIES_STATUS[series.status]]);

  return (
    <section
      className={['rb-cat-series', flip ? 'rb-cat-series--flip' : ''].filter(Boolean).join(' ')}
      aria-labelledby={`series-${series.slug}`}
    >
      <div className="rb-wrap rb-cols rb-cat-spread">
        <hr data-reveal="rule" className={`${first ? 'rb-oxford' : 'rb-rule'} rb-cat-rule`} />

        <div className="rb-cat-verso rb-scrub-x">
          <p className="rb-label rb-cat-kicker">{labelRow}</p>
          <h2 id={`series-${series.slug}`} className="rb-display-m rb-cat-title">
            {series.title}
          </h2>
          <p className="rb-deck rb-cat-logline">{series.logline}</p>
          {firstIssue.synopsis ? (
            <div className="rb-dropcap rb-cat-synopsis">
              <p className="rb-body">{firstIssue.synopsis}</p>
            </div>
          ) : null}
          <Credits credits={firstIssue.credits} className="rb-cat-credits" />
          <div className="rb-cat-actions">
            <Link href={`/comics/${firstIssue.slug}/read`} className="rb-btn rb-btn--secondary">
              Read {firstIssue.noLabel}
            </Link>
            <Link href={`/comics/${firstIssue.slug}`} className="rb-link">
              About the series
            </Link>
          </div>
        </div>

        <div className="rb-cat-recto rb-scrub-x">
          <ul className="rb-cat-issues" role="list" aria-label={`${series.title} issues`}>
            {series.issues.map((issue) => {
              const date = formatDateCompact(issue.publishedAt);
              return (
                <li key={issue.slug} className="rb-cat-issue">
                  <Cover
                    src={issue.coverImage}
                    alt={`Cover of ${issue.title}`}
                    fallbackTitle={issue.title}
                    size="m"
                    sizes="(max-width: 480px) 46vw, (max-width: 899px) 23vw, (max-width: 1100px) 190px, 220px"
                    href={`/comics/${issue.slug}`}
                    linkLabel={issue.title}
                  />
                  <p className="rb-label rb-num rb-cat-issue__label">
                    <span className="rb-numeral">{issue.catalogueLabel}</span> · {issue.noLabel}
                  </p>
                  <p className="rb-small rb-muted rb-num rb-cat-issue__meta">
                    {date ? <span>{date}</span> : null}
                    {date ? (
                      <span aria-hidden="true" className="rb-cat-dot">
                        ·
                      </span>
                    ) : null}
                    <StatusLabel status={issue.status} />
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
