import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import ShareButtons from '~/components/blog/shareButtons'
import TableOfContents from '~/components/blog/tableOfContents'
import TocMobile from '~/components/blog/tocMobile'
import ContentActions from '~/components/content/contentActions'
import { api } from '~/lib/api'
import type { ApiResponse } from '~/types/api'
import type { ApiBlogPostResponse, BlogPost } from '~/types/blog'
import { transformPost } from '~/lib/utils'
import { renderBlogContent } from '~/lib/mdx'

interface BlogPostPageProps {
  params: Promise<{
    slug: string
  }>
}

// Markdown ATX headings (#–####) or <h1>–<h4> tags, ignoring fenced code blocks.
const HEADING_MIN = 2

function countHeadings(content: string): number {
  let count = 0
  let inFence = false
  for (const line of content.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence
      continue
    }
    if (inFence) continue
    if (/^#{1,4}(\s|$)/.test(line)) count += 1
    else count += (line.match(/<h[1-4][\s>]/gi) ?? []).length
  }
  return count
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params

  let post: BlogPost | null = null
  try {
    const response: ApiResponse<ApiBlogPostResponse> = await api.getBlogPost(slug)
    // The public page only shows published posts; drafts and archived posts 404.
    const isPublished = response.success && (response.data.status ?? 'published') === 'published'
    post = isPublished ? transformPost(response.data) : null
  } catch {
    post = null
  }

  if (!post) {
    notFound()
  }

  const renderedContent = await renderBlogContent(post.rawContent)

  const hasToc = countHeadings(post.rawContent) >= HEADING_MIN

  return (
    <main id="main-content">
      {/* Article hero */}
      <header className="ink-page-hero">
        <div className="lab-shell">
          <Link href="/blog" className="ink-read" style={{ marginBottom: '1.5rem', display: 'inline-flex' }}>
            <ArrowLeft size={14} /> Back to journal
          </Link>
          <div className="ink-meta-row" style={{ marginBottom: '1rem' }}>
            <span className="ink-badge ink-badge--accent">{post.category}</span>
          </div>
          <h1 className="lab-display v2-h2" style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)' }}>
            {post.title}
          </h1>
          <p className="v2-lede">{post.description}</p>

          <div className="ink-meta-row" style={{ marginTop: '1.5rem' }}>
            <span className="ink-badge">{post.author}</span>
            <span className="ink-tag">{post.date}</span>
            <span className="ink-tag" id="readtime">
              {post.readingTime} min read
            </span>
          </div>

          <div className="lab-cta-row" style={{ marginTop: '1.5rem', alignItems: 'center' }}>
            <ContentActions
              contentType="blog"
              contentId={post.id}
              slug={post.slug}
              initialLikes={post.likes ?? 0}
              initialViews={post.views ?? 0}
              showLikes
              showBookmark
              variant="default"
            />
            <ShareButtons url={`/blog/${post.slug}`} title={post.title} />
          </div>
        </div>
      </header>

      {/* Featured image */}
      {post.image && (
        <section className="v2-section" style={{ paddingTop: 0 }}>
          <div className="lab-shell">
            <div className="ink-figure">
              <Image src={post.image} alt={post.title} fill sizes="100vw" priority />
            </div>
          </div>
        </section>
      )}

      {/* Body */}
      <section className="v2-section" style={{ paddingTop: 0 }}>
        <div className="lab-shell">
          <div
            className="ink-article-grid"
            style={hasToc ? undefined : { display: 'block' }}
          >
            {hasToc && (
              <aside className="hidden lg:block">
                <TableOfContents />
              </aside>
            )}

            <article className="ink-prose">
              {renderedContent}

              {post.tags.length > 0 && (
                <div style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '2px solid var(--rule)' }}>
                  <p className="ink-section-label">Story tags</p>
                  <div className="ink-chips">
                    {post.tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/blog?tag=${encodeURIComponent(tag)}`}
                        className="ink-chip"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </article>
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="ink-cta">
        <div className="lab-shell">
          <h2>
            Enjoyed this
            <br />
            story?
          </h2>
          <p>Explore more from the studio, or browse the full library of comics.</p>
          <div className="lab-cta-row">
            <Link href="/comics" className="lab-btn lab-btn-accent">
              Browse comics <ArrowRight size={16} />
            </Link>
            <Link href="/blog" className="lab-btn lab-btn-ghost">
              All journal posts
            </Link>
          </div>
        </div>
      </section>

      {hasToc && (
        <div className="lg:hidden">
          <TocMobile />
        </div>
      )}
    </main>
  )
}
