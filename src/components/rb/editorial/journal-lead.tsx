import Link from 'next/link';
import CoverImage from '~/components/comic/coverImage';
import { SHOW_POST_IMAGES } from '~/content/flags';
import { joinMeta } from '~/lib/editorial';
import type { BlogPost } from '~/types/blog';
import { postDateLong } from '~/components/rb/editorial/post-utils';

/**
 * Journal lead entry (§7.11): label (category · date), headline in display-m,
 * deck and byline. The 7-column 3:2 artwork only renders when SHOW_POST_IMAGES
 * is on; until then the lead is set as a typographic opener.
 */
export default function JournalLead({ post }: { post: BlogPost }) {
  const meta = joinMeta([post.category, postDateLong(post)]);
  const showImage = SHOW_POST_IMAGES && Boolean(post.image);

  return (
    <article className={['rb-journal-lead', showImage ? 'rb-journal-lead--media' : ''].filter(Boolean).join(' ')}>
      {showImage ? (
        <Link href={`/blog/${post.slug}`} className="rb-journal-lead__media" tabIndex={-1} aria-hidden="true">
          {/* TODO(owner): journal artwork must be studio-owned and credited, with scene alt text (§7.11, §9). */}
          <CoverImage
            src={post.image}
            alt=""
            fallbackTitle={post.title}
            fill
            sizes="(min-width: 900px) 58vw, 100vw"
            priority
            quality={80}
          />
        </Link>
      ) : null}

      <div className="rb-journal-lead__body">
        {meta ? <p className="rb-label rb-journal-lead__meta">{meta}</p> : null}
        <h2 className="rb-display-m rb-journal-lead__title">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>
        {post.description ? <p className="rb-deck rb-journal-lead__deck">{post.description}</p> : null}
        {post.author ? <p className="rb-label rb-journal-lead__byline">By {post.author}</p> : null}
      </div>
    </article>
  );
}
