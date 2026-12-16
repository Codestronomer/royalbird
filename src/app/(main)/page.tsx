import { api } from '~/lib/api';
import { findIssue, getCatalogue } from '~/lib/catalogue';
import { formatDateCompact } from '~/lib/editorial';
import { transformPost } from '~/lib/utils';
import type { BlogPost } from '~/types/blog';
import Statement from '~/components/rb/statement';
import Dispatch from '~/components/rb/dispatch';
import CoverStory from '~/components/rb/home/cover-story';
import SeriesSpread from '~/components/rb/home/series-spread';
import Plates from '~/components/rb/home/plates';
import JournalTeaser, { type JournalEntry } from '~/components/rb/home/journal-teaser';

export const revalidate = 60;

/** The journal section appears only once there are three real posts (§8.1, §10). */
const JOURNAL_MIN_POSTS = 3;
const JOURNAL_LIMIT = '10';

async function getJournalPosts(): Promise<BlogPost[]> {
  try {
    const res = await api.getBlogPosts({ status: 'published', limit: JOURNAL_LIMIT });
    if (!res.success || !Array.isArray(res.data)) return [];
    return res.data.map(transformPost);
  } catch {
    // The journal is optional on the home page: an API failure means no posts.
    return [];
  }
}

/**
 * Home (direction.md §8.1).
 * With journal:   Cover · Now publishing · Plates · Journal · Statement · Dispatch
 * Without:        Cover · Statement · Now publishing · Plates · Dispatch
 * Night and Royal are never adjacent (§6.3). Nothing shows twice: the cover story's
 * series is not repeated in Now publishing and its key art is not repeated in Plates.
 */
export default async function Page() {
  const [catalogue, posts] = await Promise.all([getCatalogue(), getJournalPosts()]);

  const cover = catalogue.latestIssue ? findIssue(catalogue, catalogue.latestIssue.slug) : null;
  // No release, series or artwork twice on one page (direction.md §1, §8.1): the cover story's
  // series does not repeat as a spread in Now publishing, and its key art is not repeated as a
  // plate. With a single series the cover story is the only place that series appears on home.
  const publishingSeries = cover
    ? catalogue.series.filter((series) => series.slug !== cover.series.slug)
    : catalogue.series;
  const showJournal = posts.length >= JOURNAL_MIN_POSTS;

  const journal: JournalEntry[] = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    deck: post.description,
    category: post.category,
    dateLabel: formatDateCompact(post.date),
    author: post.author,
  }));

  const emptyState = (
    <section className="rb-section rb-ground-paper rb-cover-story-section rb-home-empty">
      <div className="rb-wrap">
        <h1 className="rb-display-m rb-home-empty__title">No issues are published yet.</h1>
      </div>
    </section>
  );

  const nowPublishing = publishingSeries.length > 0 ? (
    <section className="rb-now-publishing rb-ground-paper" aria-labelledby="now-publishing-title">
      <div className="rb-wrap rb-now-publishing__head">
        <hr className="rb-oxford" data-reveal="rule" />
        <h2
          id="now-publishing-title"
          className="rb-label rb-now-publishing__label"
          data-reveal="fade"
          style={{ '--rb-delay': '120ms' } as React.CSSProperties}
        >
          Now publishing
        </h2>
      </div>
      {publishingSeries.map((series, index) => (
        <SeriesSpread key={series.slug} series={series} flipped={index % 2 === 1} />
      ))}
    </section>
  ) : null;

  const plates = <Plates excludeSrc={cover?.series.keyArt?.url} />;

  const statement = (
    <Statement attribution="Royal Bird Studios" href="/about" linkLabel="About the studio">
      Myths, cities and futures from across the continent.
    </Statement>
  );

  return (
    <>
      {cover ? <CoverStory issue={cover.issue} series={cover.series} /> : emptyState}

      {showJournal ? (
        <>
          {/* Plates (Night) → Journal (Paper) → Statement (Royal): Night and Royal stay apart. */}
          {nowPublishing}
          {plates}
          <JournalTeaser entries={journal} />
          {statement}
          <Dispatch />
        </>
      ) : cover ? (
        <>
          {statement}
          {nowPublishing}
          {plates}
          <Dispatch />
        </>
      ) : (
        <>
          {/* Empty catalogue and no journal: Dispatch (Paper) keeps Royal and Night apart. */}
          {statement}
          <Dispatch />
          {plates}
        </>
      )}
    </>
  );
}
