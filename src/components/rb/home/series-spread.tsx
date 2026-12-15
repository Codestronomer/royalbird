import Link from 'next/link';
import Cover from '~/components/rb/cover';
import Credits from '~/components/rb/credits';
import ContentsList, { type ContentsRow } from '~/components/rb/contents-list';
import { formatDateCompact } from '~/lib/editorial';
import type { SeriesView } from '~/lib/catalogue';

interface SeriesSpreadProps {
  series: SeriesView;
  /** Mirrors the spread: even indexes keep the cover on the right, odd ones flip it left. */
  flipped?: boolean;
}

const SERIES_STATUS: Record<SeriesView['status'], string> = {
  ongoing: 'Ongoing',
  complete: 'Series complete',
};

/**
 * One series in "Now publishing" (direction.md §7.6): text on one page, the
 * latest issue's cover facing it on the other. Alternating spreads flip sides.
 */
export default function SeriesSpread({ series, flipped = false }: SeriesSpreadProps) {
  const titleId = `series-${series.slug}-title`;

  const labelRow = [
    'Series',
    series.catalogueRange,
    series.genres[0] ?? series.first.genres[0] ?? '',
    SERIES_STATUS[series.status],
  ]
    .filter(Boolean)
    .join(' · ');

  // Reading order (ascending by issue number, the order of `series.issues`).
  const rows: ContentsRow[] = series.issues.map((issue) => ({
    slug: issue.slug,
    catalogueLabel: issue.catalogueLabel,
    noLabel: issue.noLabel,
    dateLabel: formatDateCompact(issue.publishedAt) || undefined,
    status: issue.status,
    href: `/comics/${issue.slug}`,
  }));

  const className = [
    'rb-page',
    'rb-spread',
    'rb-series-spread',
    flipped ? 'rb-spread--flip' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article className={className} aria-labelledby={titleId}>
      <div className="rb-spread__verso rb-series-spread__text rb-scrub-x">
        <hr className="rb-oxford" />
        <p className="rb-label rb-series-spread__label">{labelRow}</p>
        {/* TODO(owner): series logo — export a transparent PNG/SVG per series and use it here (max-height 120px). */}
        <h3 id={titleId} className="rb-display-l rb-series-spread__title">
          {series.title}
        </h3>
        <p className="rb-deck rb-series-spread__logline">{series.logline}</p>
        <div className="rb-prose rb-dropcap rb-series-spread__synopsis">
          <p>{series.first.synopsis}</p>
        </div>
        <Credits credits={series.latest.credits} className="rb-series-spread__credits" />
        <div className="rb-series-spread__issues">
          <ContentsList rows={rows} label={`${series.title} issues`} />
        </div>
        <div className="rb-series-spread__actions">
          <Link href={`/comics/${series.first.slug}/read`} className="rb-btn rb-btn--secondary">
            Read {series.first.noLabel}
          </Link>
          <Link href={`/comics/${series.first.slug}`} className="rb-link">
            About the series
          </Link>
        </div>
      </div>

      <div className="rb-spread__recto rb-series-spread__art rb-scrub-x">
        <Cover
          href={`/comics/${series.latest.slug}`}
          linkLabel={series.latest.title}
          src={series.latest.coverImage}
          alt={`Cover of ${series.latest.title}`}
          fallbackTitle={series.latest.title}
          size="l"
          sizes="(min-width: 900px) 460px, (min-width: 560px) 320px, 80vw"
        />
      </div>
    </article>
  );
}
