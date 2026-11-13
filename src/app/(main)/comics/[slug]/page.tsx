import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BookOpen, Star } from 'lucide-react'
import ContentActions from '~/components/content/contentActions'
import CoverImage from '~/components/comic/coverImage'
import ReadGate from '~/components/comic/readGate'
import ShareButtons from '~/components/blog/shareButtons'
import { api } from '~/lib/api'
import { transformComic } from '~/lib/utils'
import type { ApiGenre, Comic, ComicTitleDetail } from '~/types/comics'

interface ComicDetailPageProps {
  params: Promise<{ slug: string }>
}

async function loadTitle(slug: string): Promise<ComicTitleDetail | null> {
  try {
    const response = await api.getComicTitle(slug)
    return response.success ? response.data : null
  } catch {
    return null
  }
}

async function loadIssue(slug: string): Promise<Comic | null> {
  try {
    const response = await api.getComic(slug)
    return response.success ? transformComic(response.data) : null
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: ComicDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const title = await loadTitle(slug)
  if (!title) return { title: 'Comic not found' }

  const issue = title.issues.find((i) => i.slug === slug)
  const label = issue?.issueNumber != null ? `${title.seriesTitle} — Issue ${issue.issueNumber}` : title.seriesTitle

  return {
    title: label,
    description: `${title.seriesTitle} — ${title.issueCount} issue${title.issueCount === 1 ? '' : 's'} from Royal Bird Studios.`,
    openGraph: {
      title: label,
      images: title.coverImage ? [{ url: title.coverImage }] : undefined,
    },
    alternates: { canonical: `/comics/${title.slug}` },
  }
}

export default async function ComicDetailPage({ params }: ComicDetailPageProps) {
  const { slug } = await params
  const title = await loadTitle(slug)
  if (!title) notFound()

  const selectedMeta = title.issues.find((i) => i.slug === slug) ?? title.issues[0]
  const comic = await loadIssue(selectedMeta?.slug ?? title.slug)
  if (!comic) notFound()

  const published = comic.publishedAt
    ? new Date(comic.publishedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '—'

  return (
    <main id="main-content">
      <div className="lab-shell" style={{ paddingTop: '1.75rem' }}>
        <Link href="/comics" className="ink-breadcrumb">
          <ArrowLeft size={13} /> The library
        </Link>
      </div>

      <section className="v2-section ink-section--flush">
        <div className="lab-shell">
          <div className="ink-detail-frame">
            <div className="ink-detail-grid">
              <div className="ink-detail-cover">
                <CoverImage
                  src={comic.coverImage}
                  alt={title.seriesTitle}
                  fallbackTitle={title.seriesTitle}
                  fill
                  sizes="(max-width: 900px) 100vw, 40vw"
                  priority
                />
              </div>

              <div className="ink-detail-body">
                <div className="ink-meta-row">
                  <span className="ink-badge ink-badge--accent">{comic.availability}</span>
                  {comic.featured && <span className="ink-badge">Featured</span>}
                  {comic.genres[0] && <span className="ink-tag">{comic.genres[0].name}</span>}
                  {title.issueCount > 1 && selectedMeta?.issueNumber != null && (
                    <span className="ink-tag">
                      Issue {selectedMeta.issueNumber} of {title.issueCount}
                    </span>
                  )}
                </div>

                <h1 className="ink-detail-title">{title.seriesTitle}</h1>
                <p className="ink-desc">{comic.description}</p>

                {typeof comic.rating === 'number' && comic.rating > 0 && (
                  <div className="ink-meta-row">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star
                        key={i}
                        size={15}
                        fill="currentColor"
                        className={`ink-star${i < Math.floor(comic.rating ?? 0) ? '' : ' is-off'}`}
                      />
                    ))}
                    <span className="ink-tag">{comic.rating}/5</span>
                  </div>
                )}

                <div className="ink-meta-grid">
                  <div>
                    <p className="ink-meta-label">Pages</p>
                    <p className="ink-meta-value">{comic.totalPages ?? '—'}</p>
                  </div>
                  <div>
                    <p className="ink-meta-label">Read time</p>
                    <p className="ink-meta-value">{comic.readTime ?? '—'}</p>
                  </div>
                  <div>
                    <p className="ink-meta-label">Published</p>
                    <p className="ink-meta-value">{published}</p>
                  </div>
                  <div>
                    <p className="ink-meta-label">Issues</p>
                    <p className="ink-meta-value">{title.issueCount}</p>
                  </div>
                </div>

                <div>
                  <p className="ink-section-label">Genres &amp; tags</p>
                  <div className="ink-meta-row">
                    {comic.genres.map((genre: ApiGenre) => (
                      <span key={genre.id ?? genre._id} className="ink-badge">
                        #{genre.name}
                      </span>
                    ))}
                    {comic.tags?.map((tag) => (
                      <span key={tag} className="ink-tag">
                        #{tag}
                      </span>
                    ))}
                    {comic.ageRating && (
                      <span className="ink-badge ink-badge--accent">
                        {comic.ageRating === 'ALL' ? 'All ages' : comic.ageRating}
                      </span>
                    )}
                  </div>
                </div>

                <div className="ink-detail-actions">
                  <ReadGate
                    slug={comic.slug}
                    issueNumber={comic.issueNumber}
                    issueCount={title.issueCount}
                    initialStatus={comic.processingStatus}
                    initialTotal={comic.pagesTotal}
                    initialProcessed={comic.pagesProcessed}
                  />
                  <ContentActions
                    contentType="comic"
                    contentId={comic.id}
                    slug={comic.slug}
                    initialLikes={comic.likes ?? 0}
                  />
                  <ShareButtons url={`/comics/${title.slug}`} title={title.seriesTitle} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {title.issues.length > 1 && (
        <section className="v2-section">
          <div className="lab-shell">
            <div className="v2-section-head">
              <h2 className="lab-display v2-h2">Issues</h2>
              <span className="lab-mono">
                {title.issues.length} issue{title.issues.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="ink-issues">
              {title.issues.map((issue) => (
                <Link
                  key={issue.id}
                  href={`/comics/${issue.slug}`}
                  className={`ink-issue${issue.isCurrent ? ' is-current' : ''}`}
                  aria-current={issue.isCurrent ? 'page' : undefined}
                >
                  <div className="ink-issue-media">
                    {issue.coverImage ? (
                      <CoverImage src={issue.coverImage} alt={issue.title} fallbackTitle={issue.title} fill sizes="112px" />
                    ) : (
                      <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
                        <BookOpen size={20} />
                      </div>
                    )}
                    {typeof issue.issueNumber === 'number' && (
                      <span className="ink-issue-tag">№ {issue.issueNumber}</span>
                    )}
                  </div>
                  <div className="ink-issue-body">
                    <p className="ink-issue-title">
                      {typeof issue.issueNumber === 'number' ? `Issue ${issue.issueNumber}` : issue.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  )
}
