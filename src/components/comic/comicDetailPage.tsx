'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { X, ChevronLeft, ChevronRight, Play, Star, BookOpen, ArrowRight } from 'lucide-react'
import ShareButtons from '~/components/blog/shareButtons'
import ContentActions from '~/components/content/contentActions'
import CoverImage from '~/components/comic/coverImage'
import { api } from '~/lib/api'
import type { ApiGenre, Comic, ComicIssue } from '~/types/comics'

// Hide the "Readers" meta cell for negligible counts (would otherwise read "0+").
const READERS_MIN = 100

interface ComicDetailModalProps {
  comic: Comic
  isOpen: boolean
  onClose: () => void
  onNavigate?: (direction: 'prev' | 'next') => void
  onSelectIssue?: (slug: string) => void
  hasPrevious?: boolean
  hasNext?: boolean
}

export default function ComicDetailModal({
  comic,
  isOpen,
  onClose,
  onNavigate,
  onSelectIssue,
  hasPrevious = false,
  hasNext = false,
}: ComicDetailModalProps) {
  const [issues, setIssues] = useState<ComicIssue[]>([])
  const [seriesTitle, setSeriesTitle] = useState<string>('')

  const dialogRef = useRef<HTMLDivElement>(null)
  const restoreFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!isOpen || !comic?.slug) return

    let cancelled = false

    api
      .getComicIssues(comic.slug)
      .then((response) => {
        if (cancelled || !response.success) return
        setIssues(response.data.issues ?? [])
        setSeriesTitle(response.data.seriesTitle ?? comic.title)
      })
      .catch((error) => {
        console.error('Failed to load comic issues:', error)
      })

    return () => {
      cancelled = true
    }
  }, [isOpen, comic?.slug, comic?.title])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  // Move focus into the dialog on open, trap Tab, and restore focus on close.
  useEffect(() => {
    if (!isOpen) return
    const node = dialogRef.current
    if (!node) return

    restoreFocusRef.current = document.activeElement as HTMLElement | null

    const focusable = () =>
      Array.from(
        node.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null)

    focusable()[0]?.focus()

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return
      const els = focusable()
      if (els.length === 0) {
        e.preventDefault()
        return
      }
      const first = els[0]!
      const last = els[els.length - 1]!
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }

    node.addEventListener('keydown', onKeyDown)
    return () => {
      node.removeEventListener('keydown', onKeyDown)
      restoreFocusRef.current?.focus?.()
    }
  }, [isOpen])

  if (!isOpen) return null

  const published = comic.publishedAt
    ? new Date(comic.publishedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '—'

  return (
    <>
      <div className="ink-modal-backdrop" onClick={onClose} />

      <div className="ink-modal-wrap">
        <div
          ref={dialogRef}
          className="ink-modal"
          role="dialog"
          aria-modal="true"
          aria-label={comic.title}
          tabIndex={-1}
        >
          <button type="button" onClick={onClose} className="ink-modal-close" aria-label="Close">
            <X size={18} />
          </button>

          {onNavigate && hasPrevious && (
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              className="ink-modal-nav is-prev"
              aria-label="Previous comic"
            >
              <ChevronLeft size={18} />
            </button>
          )}
          {onNavigate && hasNext && (
            <button
              type="button"
              onClick={() => onNavigate('next')}
              className="ink-modal-nav is-next"
              aria-label="Next comic"
            >
              <ChevronRight size={18} />
            </button>
          )}

          <div className="ink-modal-grid">
            <div className="ink-modal-cover">
              <CoverImage src={comic.coverImage} alt={comic.title} fallbackTitle={comic.title} fill sizes="(max-width: 900px) 100vw, 44vw" priority />
            </div>

            <div className="ink-modal-body">
              <div className="ink-meta-row">
                <span className="ink-badge ink-badge--accent">{comic.availability}</span>
                {comic.featured && <span className="ink-badge">Featured</span>}
                {comic.genres[0] && <span className="ink-tag">{comic.genres[0].name}</span>}
              </div>

              <h2 className="ink-modal-title">{comic.title}</h2>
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
                  <p className="ink-meta-value">{comic.totalPages}</p>
                </div>
                <div>
                  <p className="ink-meta-label">Read time</p>
                  <p className="ink-meta-value">{comic.readTime}</p>
                </div>
                <div>
                  <p className="ink-meta-label">Published</p>
                  <p className="ink-meta-value">{published}</p>
                </div>
                {typeof comic.readers === 'number' && comic.readers >= READERS_MIN && (
                  <div>
                    <p className="ink-meta-label">Readers</p>
                    <p className="ink-meta-value">{comic.readers.toLocaleString()}+</p>
                  </div>
                )}
              </div>

              <div>
                <p className="ink-section-label">Genres &amp; tags</p>
                <div className="ink-meta-row">
                  {comic.genres.map((genre: ApiGenre) => (
                    <span key={genre.id ?? genre._id} className="ink-badge">
                      #{genre.name}
                    </span>
                  ))}
                  {comic.ageRating && (
                    <span className="ink-badge ink-badge--accent">
                      {comic.ageRating === 'ALL' ? 'All ages' : comic.ageRating}
                    </span>
                  )}
                </div>
              </div>

              {issues.length > 1 && (
                <div>
                  <p className="ink-section-label">
                    Issues{seriesTitle ? ` in ${seriesTitle}` : ''} · {issues.length}
                  </p>
                  <div className="ink-issues">
                    {issues.map((issue) => (
                      <button
                        key={issue.id}
                        type="button"
                        disabled={issue.isCurrent}
                        onClick={() => onSelectIssue?.(issue.slug)}
                        className={`ink-issue${issue.isCurrent ? ' is-current' : ''}`}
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
                          <p className="ink-issue-title">{issue.title}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="ink-actions">
                <Link href={`/comics/${comic.slug}/read`} className="lab-btn lab-btn-accent">
                  <Play size={16} /> Read
                </Link>
                <ContentActions
                  contentType="comic"
                  contentId={comic.id}
                  slug={comic.slug}
                  initialLikes={comic.likes ?? 0}
                  variant="compact"
                />
                <ShareButtons url={`/comics/${comic.slug}`} title={comic.title} />
                <Link href={`/comics/${comic.slug}`} className="ink-read" style={{ marginLeft: 'auto' }}>
                  View full page <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
