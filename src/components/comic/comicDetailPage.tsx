'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { X, ChevronLeft, ChevronRight, Play, Heart, Bookmark, Star, BookOpen } from 'lucide-react'
import ShareButtons from '~/components/blog/shareButtons'
import { api } from '~/lib/api'
import type { ApiGenre, Comic, ComicIssue } from '~/types/comics'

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
  const [isLiked, setIsLiked] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [issues, setIssues] = useState<ComicIssue[]>([])
  const [seriesTitle, setSeriesTitle] = useState<string>('')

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

  if (!isOpen) return null

  const published = comic.publishedAt
    ? new Date(comic.publishedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '—'

  return (
    <>
      <div className="ink-modal-backdrop" onClick={onClose} />

      <div className="ink-modal-wrap">
        <div className="ink-modal" role="dialog" aria-modal="true" aria-label={comic.title}>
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
              <Image src={comic.coverImage} alt={comic.title} fill sizes="(max-width: 900px) 100vw, 44vw" priority />
            </div>

            <div className="ink-modal-body">
              <div className="ink-meta-row">
                <span className="ink-badge ink-badge--accent">{comic.availability}</span>
                {comic.featured && <span className="ink-badge">Featured</span>}
                {comic.genres[0] && <span className="ink-tag">{comic.genres[0].name}</span>}
              </div>

              <h2 className="ink-modal-title">{comic.title}</h2>
              <p className="ink-desc">{comic.description}</p>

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
                <div>
                  <p className="ink-meta-label">Readers</p>
                  <p className="ink-meta-value">{comic.readers?.toLocaleString() ?? 0}+</p>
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
                            <Image src={issue.coverImage} alt={issue.title} fill sizes="112px" />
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
                <button
                  type="button"
                  onClick={() => setIsLiked(!isLiked)}
                  className={`ink-icon-btn${isLiked ? ' is-on' : ''}`}
                  aria-label="Like"
                  aria-pressed={isLiked}
                >
                  <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className={`ink-icon-btn${isBookmarked ? ' is-on' : ''}`}
                  aria-label="Bookmark"
                  aria-pressed={isBookmarked}
                >
                  <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
                </button>
                <ShareButtons url={`/comics/${comic.slug}`} title={comic.title} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
