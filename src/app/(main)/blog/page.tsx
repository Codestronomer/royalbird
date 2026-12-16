import type { Metadata } from 'next';
import Dispatch from '~/components/rb/dispatch';
import JournalLead from '~/components/rb/editorial/journal-lead';
import JournalList from '~/components/rb/editorial/journal-list';
import { postFromApi, sortPostsNewestFirst } from '~/components/rb/editorial/post-utils';
import { api } from '~/lib/api';
import type { BlogPost } from '~/types/blog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Journal',
  description: 'Notes from the studio: process, craft and the stories behind Royal Bird.',
};

/**
 * Journal (§8.5, §7.11): header, lead entry, then the list. Text-only while
 * SHOW_POST_IMAGES is off. Search, category filters and pagination stay hidden
 * until the thresholds in §10 are met (≥ 12 posts, ≥ 3 categories of ≥ 3 posts).
 * Motion (plan 004): the Oxford rule draws in and the rows reveal in the small
 * stagger tier; the header and the lead entry stay still.
 */
export default async function BlogPage() {
  let posts: BlogPost[] = [];

  try {
    const response = await api.getBlogPosts({ status: 'published', limit: '50' });
    if (response.success && Array.isArray(response.data)) {
      posts = sortPostsNewestFirst(
        response.data
          .filter((post) => (post.status ?? 'published') === 'published')
          .map(postFromApi),
      );
    }
  } catch {
    // The API is unavailable: fall through to the honest empty state.
    posts = [];
  }

  const lead = posts.find((post) => post.featured) ?? posts[0];
  const rest = lead ? posts.filter((post) => post.slug !== lead.slug) : [];
  const countLabel = `${posts.length} ${posts.length === 1 ? 'entry' : 'entries'}`;

  return (
    <main className="rb-journal rb-ground-paper">
      <section className="rb-section rb-journal__section">
        <div className="rb-wrap">
          <header className="rb-journal__head">
            <p className="rb-label rb-journal__kicker">The Journal</p>
            <h1 className="rb-display-l rb-journal__title">Journal</h1>
            <p className="rb-deck rb-journal__intro">
              Notes from the studio: process, craft and the stories behind Royal Bird.
            </p>
            {posts.length > 0 ? (
              <p className="rb-label rb-num rb-journal__count">{countLabel}</p>
            ) : null}
          </header>

          {lead ? (
            <>
              <JournalLead post={lead} />

              {rest.length > 0 ? (
                <>
                  <hr className="rb-oxford rb-journal__rule" data-reveal="rule" />
                  <h2 className="rb-sr">More entries</h2>
                  <JournalList posts={rest} />
                </>
              ) : null}
            </>
          ) : (
            <p className="rb-deck rb-journal__empty">No journal entries yet.</p>
          )}
        </div>
      </section>

      <Dispatch />
    </main>
  );
}
