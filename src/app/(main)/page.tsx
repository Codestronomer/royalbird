import { api } from '~/lib/api';
import { getCatalogue } from '~/lib/catalogue';
import { formatDateCompact } from '~/lib/editorial';
import { transformPost } from '~/lib/utils';
import type { BlogPost } from '~/types/blog';
import { PLATE_OPENER } from '~/content/plates';
import Statement from '~/components/rb/statement';
import Dispatch from '~/components/rb/dispatch';
import StudioHero from '~/components/rb/home/studio-hero';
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
 * With journal:   Studio hero · Now publishing · Plates · Journal · Statement · Dispatch
 * Without:        Studio hero · Statement · Now publishing · Plates · Dispatch
 * Night and Royal are never adjacent (§6.3). No artwork shows twice: the studio hero's
 * ensemble poster is not repeated as a plate in Plates.
 */
export default async function Page() {
  const [catalogue, posts] = await Promise.all([getCatalogue(), getJournalPosts()]);
  const showJournal = posts.length >= JOURNAL_MIN_POSTS;

  const journal: JournalEntry[] = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    deck: post.description,
    category: post.category,
    dateLabel: formatDateCompact(post.date),
    author: post.author,
  }));

  const nowPublishing =
    catalogue.series.length > 0 ? (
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
        {catalogue.series.map((series, index) => (
          <SeriesSpread key={series.slug} series={series} flipped={index % 2 === 1} />
        ))}
      </section>
    ) : (
      <section className="rb-section rb-ground-paper rb-home-empty" aria-labelledby="home-empty-title">
        <div className="rb-wrap">
          <h2 id="home-empty-title" className="rb-display-m rb-home-empty__title">
            No issues are published yet.
          </h2>
        </div>
      </section>
    );

  // The studio hero carries the ensemble poster; Plates leaves that artwork out so no image
  // shows twice on the page (direction.md §1, §8.1).
  const plates = <Plates excludeSrc={PLATE_OPENER.url} />;

  const statement = (
    <Statement attribution="Royal Bird Studios" href="/about" linkLabel="About the studio">
      We publish two series: a future Nigeria, and a Lagos body swap.
    </Statement>
  );

  return (
    <>
      <StudioHero />

      {showJournal ? (
        <>
          {/* Plates (Night) → Journal (Paper) → Statement (Royal): Night and Royal stay apart. */}
          {nowPublishing}
          {plates}
          <JournalTeaser entries={journal} />
          {statement}
          <Dispatch />
        </>
      ) : (
        <>
          {/* Without the journal: Statement (Royal) → Now publishing (Paper) → Plates (Night). */}
          {statement}
          {nowPublishing}
          {plates}
          <Dispatch />
        </>
      )}
    </>
  );
}
