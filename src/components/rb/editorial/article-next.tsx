import Link from 'next/link';
import { joinMeta } from '~/lib/editorial';
import type { BlogPost } from '~/types/blog';
import { postDateLong } from '~/components/rb/editorial/post-utils';

/**
 * End of article: one "Next in the journal" entry, set like the journal lead
 * (§7.12). The whole block is a link.
 */
export default function ArticleNext({ post }: { post: BlogPost }) {
  const meta = joinMeta([post.category, postDateLong(post)]);

  return (
    <section className="rb-next" aria-labelledby="next-in-journal">
      <div className="rb-wrap">
        <hr className="rb-oxford" data-reveal="rule" />
        <h2 id="next-in-journal" className="rb-label rb-next__label">
          Next in the journal
        </h2>
        <Link
          href={`/blog/${post.slug}`}
          className="rb-next__link"
          data-reveal=""
          style={{ '--rb-delay': '140ms' } as React.CSSProperties}
        >
          {meta ? <span className="rb-label rb-next__meta">{meta}</span> : null}
          <span className="rb-display-m rb-next__title">{post.title}</span>
          {post.description ? <span className="rb-deck rb-next__deck">{post.description}</span> : null}
          {post.author ? <span className="rb-label rb-next__byline">By {post.author}</span> : null}
        </Link>
      </div>
    </section>
  );
}
