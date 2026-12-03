'use client'

import { useEffect, useState } from 'react'
import { Bookmark, Heart, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '~/lib/api'

type ContentType = 'comic' | 'blog'

interface ContentActionsProps {
  contentType: ContentType
  contentId?: string
  slug: string
  initialLikes?: number
  initialViews?: number
  showLikes?: boolean
  showBookmark?: boolean
  variant?: 'default' | 'compact' | 'sidebar'
}

const BOOKMARK_KEY: Record<ContentType, string> = {
  comic: 'bookmarked_comics',
  blog: 'bookmarked_posts',
}

// Don't show counts that read as "zero" to visitors.
const LIKE_COUNT_MIN = 10
const VIEWS_BADGE_MIN = 1000

const readBookmarks = (contentType: ContentType): string[] => {
  try {
    return JSON.parse(localStorage.getItem(BOOKMARK_KEY[contentType]) ?? '[]') as string[]
  } catch {
    return []
  }
}

export default function ContentActions({
  contentType,
  contentId,
  slug,
  initialLikes = 0,
  initialViews = 0,
  showLikes = true,
  showBookmark = true,
  variant = 'default',
}: ContentActionsProps) {
  const [likes, setLikes] = useState(initialLikes)
  const [isLiked, setIsLiked] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [likeLoading, setLikeLoading] = useState(false)

  useEffect(() => {
    if (!contentId) return
    let cancelled = false

    const status =
      contentType === 'comic'
        ? api.checkComicLikeStatus(contentId)
        : api.checkLikeStatus(contentId)

    status
      .then((res) => {
        if (cancelled || !res.success) return
        setIsLiked(res.data.hasLiked)
        setLikes(res.data.likes)
      })
      .catch(() => undefined)

    setIsBookmarked(readBookmarks(contentType).includes(slug))

    return () => {
      cancelled = true
    }
  }, [contentId, contentType, slug])

  const toggleLike = async () => {
    if (!contentId || likeLoading) return
    const next = !isLiked
    setLikeLoading(true)
    setIsLiked(next)
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)))
    try {
      const res = next
        ? contentType === 'comic'
          ? await api.likeComic(contentId)
          : await api.likeBlogPost(contentId)
        : contentType === 'comic'
          ? await api.unlikeComic(contentId)
          : await api.unlikeBlogPost(contentId)
      if (!res.success) throw new Error(res.message ?? 'Failed')
      setLikes(res.data.likes)
    } catch {
      setIsLiked(!next)
      setLikes((n) => Math.max(0, n + (next ? -1 : 1)))
      toast.error('Could not update like')
    } finally {
      setLikeLoading(false)
    }
  }

  const toggleBookmark = () => {
    try {
      const saved = readBookmarks(contentType)
      const next = isBookmarked ? saved.filter((s) => s !== slug) : [...saved, slug]
      localStorage.setItem(BOOKMARK_KEY[contentType], JSON.stringify(next))
      setIsBookmarked(!isBookmarked)
      toast.success(isBookmarked ? 'Removed from bookmarks' : 'Saved to bookmarks')
    } catch {
      toast.error('Could not update bookmark')
    }
  }

  if (variant === 'sidebar') {
    return (
      <div className="flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={toggleLike}
          disabled={likeLoading || !contentId}
          className={`ink-icon-btn${isLiked ? ' is-on' : ''}`}
          aria-label={isLiked ? 'Unlike' : 'Like'}
          aria-pressed={isLiked}
        >
          {likeLoading ? (
            <Loader2 size={18} className="ink-spin" />
          ) : (
            <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
          )}
        </button>
        {showBookmark && (
          <button
            type="button"
            onClick={toggleBookmark}
            className={`ink-icon-btn${isBookmarked ? ' is-on' : ''}`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
            aria-pressed={isBookmarked}
          >
            <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>
    )
  }

  if (variant === 'compact') {
    return (
      <>
        <button
          type="button"
          onClick={toggleLike}
          disabled={likeLoading || !contentId}
          className={`ink-icon-btn${isLiked ? ' is-on' : ''}`}
          aria-label={isLiked ? 'Unlike' : 'Like'}
          aria-pressed={isLiked}
        >
          {likeLoading ? (
            <Loader2 size={18} className="ink-spin" />
          ) : (
            <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
          )}
        </button>
        {showBookmark && (
          <button
            type="button"
            onClick={toggleBookmark}
            className={`ink-icon-btn${isBookmarked ? ' is-on' : ''}`}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
            aria-pressed={isBookmarked}
          >
            <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
        )}
      </>
    )
  }

  return (
    <>
      <button
        type="button"
        onClick={toggleLike}
        disabled={likeLoading || !contentId}
        className={`lab-btn ${isLiked ? 'lab-btn-accent' : 'lab-btn-ghost'} disabled:opacity-70`}
        aria-label={isLiked ? 'Unlike' : 'Like'}
        aria-pressed={isLiked}
      >
        {likeLoading ? (
          <Loader2 size={16} className="ink-spin" />
        ) : (
          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
        )}
        {showLikes && (
          <span>
            {likes >= LIKE_COUNT_MIN
              ? `${likes.toLocaleString()} ${likes === 1 ? 'Like' : 'Likes'}`
              : isLiked
                ? 'Liked'
                : 'Like'}
          </span>
        )}
      </button>
      {showBookmark && (
        <button
          type="button"
          onClick={toggleBookmark}
          className={`lab-btn ${isBookmarked ? 'lab-btn-accent' : 'lab-btn-ghost'}`}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
          aria-pressed={isBookmarked}
        >
          <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
          <span>{isBookmarked ? 'Saved' : 'Save'}</span>
        </button>
      )}
      {initialViews >= VIEWS_BADGE_MIN && (
        <span className="ink-badge">{initialViews.toLocaleString()} views</span>
      )}
    </>
  )
}
