import Link from 'next/link';
import Cover from '~/components/rb/cover';
import CoverImage from '~/components/comic/coverImage';
import Credits from '~/components/rb/credits';
import StatusLabel from '~/components/rb/status-label';
import { formatPages, joinMeta } from '~/lib/editorial';
import type { IssueView, SeriesView } from '~/lib/catalogue';
import CoverReveal from './cover-reveal';
import ContinueLink from './continue-link';

interface CoverStoryProps {
  issue: IssueView;
  series: SeriesView;
}

/**
 * The home page's cover story (direction.md §7.5, §8.1): a spread with the
 * cover line on the verso and the series key art bleeding off the right edge
 * on the recto. Below 900px the issue cover comes first, then the text.
 */
export default function CoverStory({ issue, series }: CoverStoryProps) {
  const first = series.first;
  const hasEarlier = first.slug !== issue.slug;
  const secondaryHref = hasEarlier ? `/comics/${first.slug}` : `/comics/${issue.slug}`;
  const secondaryLabel = hasEarlier ? `Start at ${first.noLabel}` : 'About this issue';

  const meta = joinMeta([formatPages(issue.pages), issue.readTime]);
  const hasCredits = issue.credits.length > 0;
  const hasMeta = Boolean(meta);

  // Stagger order for the rise-in lines (60ms apart); the cover hides the
  // desktop-only credits, so the indices close up when a line is missing.
  const rise = {
    kicker: 0,
    headline: 1,
    credits: 2,
    actions: hasCredits ? 3 : 2,
    meta: hasCredits ? 4 : 3,
  };

  const keyArt = series.keyArt;
  const artAlt = keyArt?.alt ?? `Key art for ${series.title}`;
  const artPosition = keyArt?.focal ? { objectPosition: keyArt.focal } : undefined;

  return (
    <CoverReveal>
      <section className="rb-section rb-ground-paper rb-cover-story-section" aria-labelledby="cover-story-title">
        <div className="rb-page rb-spread rb-cover-story">
          <div className="rb-spread__verso rb-cover-story__verso">
            <div className="rb-cover-story__cover">
              <Cover
                href={`/comics/${issue.slug}`}
                linkLabel={issue.title}
                src={issue.coverImage}
                alt={`Cover of ${issue.title}`}
                fallbackTitle={issue.title}
                sizes="(min-width: 900px) 1px, (min-width: 560px) 480px, calc(100vw - 40px)"
              />
            </div>

            <p className="rb-label rb-cover-story__kicker" data-rise={rise.kicker}>
              {series.title} · {issue.noLabel} · <StatusLabel status={issue.status} />
            </p>

            <h1 id="cover-story-title" className="rb-cover-story__headline" data-rise={rise.headline}>
              {issue.coverLine}
            </h1>

            {hasCredits ? (
              <div className="rb-cover-story__credits" data-rise={rise.credits}>
                <Credits credits={issue.credits} />
              </div>
            ) : null}

            <div className="rb-cover-story__actions" data-rise={rise.actions}>
              <Link href={`/comics/${issue.slug}/read`} className="rb-btn rb-btn--primary rb-cover-story__read">
                Read {issue.noLabel}
              </Link>
              <span className="rb-cover-story__links">
                <Link href={secondaryHref} className="rb-link">
                  {secondaryLabel}
                </Link>
                <ContinueLink issueId={issue.id} slug={issue.slug} noLabel={issue.noLabel} />
              </span>
            </div>

            {hasMeta ? (
              <p className="rb-small rb-muted rb-num rb-cover-story__meta" data-rise={rise.meta}>
                {meta}
              </p>
            ) : null}
          </div>

          <div
            className="rb-spread__recto rb-cover-story__recto rb-scrub-parallax"
            style={{ '--rb-parallax-y': '40px' } as React.CSSProperties}
          >
            <div className="rb-cover-story__art">
              <CoverImage
                src={keyArt?.url}
                alt={artAlt}
                fallbackTitle={series.title}
                fill
                sizes="(min-width: 900px) 50vw, 1px"
                priority
                tone="dark"
                style={artPosition}
              />
            </div>
          </div>
        </div>
      </section>
    </CoverReveal>
  );
}
