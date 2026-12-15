import Link from 'next/link';
import type { ReactNode } from 'react';
import { formatReadingMinutes, joinMeta } from '~/lib/editorial';
import type { BlogPost } from '~/types/blog';
import { postDateLong } from '~/components/rb/editorial/post-utils';

/**
 * Article header (§7.12): back link, kicker (category · date), headline,
 * deck and byline — all on the same left edge as the body. `children`
 * renders beneath the byline (the inline Contents disclosure below 1200px).
 */
export default function ArticleHeader({ post, children }: { post: BlogPost; children?: ReactNode }) {
  const kicker = joinMeta([post.category, postDateLong(post)]);
  const reading = formatReadingMinutes(post.readingTime);

  return (
    <header className="rb-article-head">
      <Link href="/blog" className="rb-link rb-link--plain rb-article__back">
        ← Journal
      </Link>

      {kicker ? <p className="rb-label rb-article__kicker">{kicker}</p> : null}

      <h1 className="rb-display-l rb-article__title">{post.title}</h1>

      {post.description ? <p className="rb-deck rb-article__deck">{post.description}</p> : null}

      {post.author || reading ? (
        <p className="rb-ui rb-article__byline">
          {post.author ? <span>By {post.author}</span> : null}
          {post.author && reading ? (
            <span className="rb-muted" aria-hidden="true">
              ·
            </span>
          ) : null}
          {reading ? <span className="rb-muted">{reading}</span> : null}
        </p>
      ) : null}

      {children}
    </header>
  );
}
