import Link from 'next/link';
import type { BlogPost } from '~/types/blog';
import { postDateLong } from '~/components/rb/editorial/post-utils';

/**
 * Journal list (§7.11): date (label, tabular) · title · deck · category.
 * The whole row is one link; hairline separators; Paper-sunk on hover.
 */
export default function JournalList({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <ul className="rb-journal-list" data-reveal-stagger="" data-reveal-size="s">
      {posts.map((post) => {
        const date = postDateLong(post);
        return (
          <li key={post.slug} className="rb-journal-list__item">
            <Link href={`/blog/${post.slug}`} className="rb-journal-list__row">
              <span className="rb-label rb-num rb-journal-list__date">{date}</span>
              <span className="rb-journal-list__main">
                <span className="rb-title rb-journal-list__title">{post.title}</span>
                {post.description ? (
                  <span className="rb-small rb-muted rb-journal-list__deck">{post.description}</span>
                ) : null}
              </span>
              <span className="rb-label rb-journal-list__cat">{post.category}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
