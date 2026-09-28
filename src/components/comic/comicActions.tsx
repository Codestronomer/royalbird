'use client'

import { useEffect, useState } from 'react'
import { Bookmark, Heart, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '~/lib/api'

interface ComicActionsProps {
  comicId?: string
  comicSlug: string
  initialLikes?: number
  showLikes?: boolean
  showBookmark?: boolean
  variant?: 'default' | 'compact'
}

const BOOKMARK_KEY = 'bookmarked_comics'

export default function ComicActions({
  comicId,
  comicSlug,
  initialLikes = 0,
  showLikes = true,
  showBookmark = true,
  variant = 'default',
}: ComicActionsProps) {
  const [likes, setLikes] = useState(initialLikes)
  const [isLiked, setIsLiked] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [likeLoading, setLikeLoading] = useState(false)

  useEffect(() => {
    if (!comicId) return
    let cancelled = false

    api
      .checkComicLikeStatus(comicId)
      .then((res) => {
        if (cancelled || !res.success) return
        setIsLiked(res.data.hasLiked)
        setLikes(res.data.likes)
      })
      .catch(() => undefined)

    try {
      const saved = JSON.parse(localStorage.getItem(BOOKMARK_KEY) ?? '[]') as string[]
      setIsBookmarked(saved.includes(comicSlug))
    } catch {
      // Ignore malformed storage.
    }

    return () => {
      cancelled = true
    }
  }, [comicId, comicSlug])

  const toggleLike = async () => {
    if (!comicId || likeLoading) return
    const next = !isLiked
    setLikeLoading(true)
    setIsLiked(next)
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)))
    try {
      const res = next ? await api.likeComic(comicId) : await api.unlikeComic(comicId)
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
      const saved = JSON.parse(localStorage.getItem(BOOKMARK_KEY) ?? '[]') as string[]
      const next = isBookmarked ? saved.filter((s) => s !== comicSlug) : [...saved, comicSlug]
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next))
      setIsBookmarked(!isBookmarked)
      toast.success(isBookmarked ? 'Removed from bookmarks' : 'Saved to bookmarks')
    } catch {
      toast.error('Could not update bookmark')
    }
  }

  if (variant === 'compact') {
    return (
      <>
        <button
          type="button"
          onClick={toggleLike}
          disabled={likeLoading || !comicId}
          className={`ink-icon-btn${isLiked ? ' is-on' : ''}`}
          aria-label={isLiked ? 'Unlike this comic' : 'Like this comic'}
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
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark comic'}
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
        disabled={likeLoading || !comicId}
        className={`lab-btn ${isLiked ? 'lab-btn-accent' : 'lab-btn-ghost'} disabled:opacity-70`}
        aria-label={isLiked ? 'Unlike this comic' : 'Like this comic'}
        aria-pressed={isLiked}
      >
        {likeLoading ? (
          <Loader2 size={16} className="ink-spin" />
        ) : (
          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
        )}
        {showLikes && (
          <span>
            {likes.toLocaleString()} {likes === 1 ? 'Like' : 'Likes'}
          </span>
        )}
      </button>
      {showBookmark && (
        <button
          type="button"
          onClick={toggleBookmark}
          className={`lab-btn ${isBookmarked ? 'lab-btn-accent' : 'lab-btn-ghost'}`}
          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark comic'}
          aria-pressed={isBookmarked}
        >
          <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
          <span>{isBookmarked ? 'Saved' : 'Save'}</span>
        </button>
      )}
    </>
  )
}
