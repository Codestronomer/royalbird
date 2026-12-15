import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import TableOfContents from '~/components/blog/tableOfContents';
import TocMobile from '~/components/blog/tocMobile';
import CoverImage from '~/components/comic/coverImage';
import ContentActions from '~/components/content/contentActions';
import ArticleHeader from '~/components/rb/editorial/article-header';
import ArticleNext from '~/components/rb/editorial/article-next';
import ContentsSpy from '~/components/rb/editorial/contents-spy';
import { postFromApi, sortPostsNewestFirst } from '~/components/rb/editorial/post-utils';
import ShareButton from '~/components/rb/share-button';
import { SHOW_POST_IMAGES } from '~/content/flags';
import { api } from '~/lib/api';
import { processBlogSource, renderBlogContent } from '~/lib/mdx';
import type { ApiResponse } from '~/types/api';
import type { ApiBlogPostResponse, BlogPost } from '~/types/blog';

interface BlogPostPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 60;

/** Contents list appears only when the body has at least this many H2 headings (§7.12). */
const HEADING_MIN = 3;

/** Published post by slug; drafts, archived posts and missing slugs give null. */
const getPost = cache(async (slug: string): Promise<BlogPost | null> => {
  try {
    const response: ApiResponse<ApiBlogPostResponse> = await api.getBlogPost(slug);
    // The public page only shows published posts; drafts and archived posts 404.
    const isPublished = response.success && (response.data.status ?? 'published') === 'published';
    return isPublished ? postFromApi(response.data) : null;
  } catch {
    return null;
  }
});

/** Published posts, newest first — used to find the next entry. */
const getPublishedPosts = cache(async (): Promise<BlogPost[]> => {
  try {
    const response = await api.getBlogPosts({ status: 'published', limit: '50' });
    if (!response.success || !Array.isArray(response.data)) return [];
    return sortPostsNewestFirst(
      response.data
        .filter((post) => (post.status ?? 'published') === 'published')
        .map(postFromApi),
    );
  } catch {
    return [];
  }
});

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: 'Story not found' };

  // No image while journal artwork is off (SHOW_POST_IMAGES).
  const images = SHOW_POST_IMAGES && post.image ? [{ url: post.image, alt: post.title }] : undefined;

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.description,
      ...(post.publishedAt ? { publishedTime: post.publishedAt } : {}),
      ...(post.author ? { authors: [post.author] } : {}),
      ...(images ? { images } : {}),
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  const { source, headings } = processBlogSource(post.rawContent, post.title);
  const [renderedContent, allPosts] = await Promise.all([
    renderBlogContent(source),
    getPublishedPosts(),
  ]);

  const index = allPosts.findIndex((entry) => entry.slug === post.slug);
  const next = index >= 0 ? (allPosts[index + 1] ?? null) : null;
  const hasToc = headings.length >= HEADING_MIN;
  const showLeadFigure = SHOW_POST_IMAGES && Boolean(post.image);

  return (
    <main className="rb-article rb-ground-paper">
      {hasToc ? <ContentsSpy /> : null}
      <div className="rb-article__top">
        <div className="rb-wrap">
          <div
            className={['rb-article__layout', hasToc ? 'rb-article__layout--toc' : '']
              .filter(Boolean)
              .join(' ')}
          >
            {hasToc ? (
              <aside className="rb-article__margin">
                <TableOfContents headings={headings} />
              </aside>
            ) : null}

            <div className="rb-article__col">
              <ArticleHeader post={post}>
                {hasToc ? <TocMobile headings={headings} /> : null}
              </ArticleHeader>

              {showLeadFigure ? (
                <figure className="rb-article__lead">
                  <div className="rb-article__lead-frame">
                    {/* TODO(owner): confirm alt text, caption and credit once journal art is studio-owned (§7.12, §9). */}
                    <CoverImage
                      src={post.image}
                      alt=""
                      fallbackTitle={post.title}
                      fill
                      sizes="(min-width: 1200px) 1040px, 92vw"
                      priority
                      quality={80}
                    />
                  </div>
                  <figcaption className="rb-small rb-muted rb-article__caption">{post.title}</figcaption>
                </figure>
              ) : null}

              <article className="rb-prose rb-prose--article rb-dropcap">{renderedContent}</article>

              {/* TODO(owner): author note — no author bios exist in the content model yet (§7.12). */}

              <footer className="rb-article__end" data-reveal="fade">
                {post.tags.length > 0 ? (
                  <ul className="rb-article__tags" aria-label="Tags">
                    {post.tags.map((tag) => (
                      <li key={tag} className="rb-label rb-article__tag">
                        #{tag}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="rb-article__actions">
                  <ContentActions
                    contentType="blog"
                    contentId={post.id}
                    slug={post.slug}
                    initialLikes={post.likes ?? 0}
                    variant="compact"
                  />
                  <ShareButton url={`/blog/${post.slug}`} title={post.title} text={post.description} />
                </div>
              </footer>
            </div>
          </div>
        </div>
      </div>

      {next ? <ArticleNext post={next} /> : null}
    </main>
  );
}
