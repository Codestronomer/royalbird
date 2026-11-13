'use client'

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search, ChevronDown, ArrowRight, Loader2, X } from 'lucide-react'

import ComicCard from '~/components/comic/comicCard'
import CoverImage from '~/components/comic/coverImage'
import ComicDetailModal from '~/components/comic/comicDetailPage'
import { useComicModal } from '~/hooks/useComicModal'
import { api } from '~/lib/api'
import type { ApiGenre, ComicTitle } from '~/types/comics'
import { transformComic } from '~/lib/utils'
import toast from 'react-hot-toast'

const sortOptions = [
  { label: 'Newest First', value: '-publishedAt' },
  { label: 'A to Z', value: 'title' },
]

function ComicsBrowser() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const q = searchParams.get('q') ?? ''
  const genre = searchParams.get('genre') ?? ''
  const sort = searchParams.get('sort') ?? '-publishedAt'

  const { selectedComic, isModalOpen, openModal, closeModal } = useComicModal()

  const [searchInput, setSearchInput] = useState(q)
  const [titles, setTitles] = useState<ComicTitle[]>([])
  const [featured, setFeatured] = useState<ComicTitle[]>([])
  const [genres, setGenres] = useState<ApiGenre[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(updates)) {
        if (value) params.set(key, value)
        else params.delete(key)
      }
      const query = params.toString()
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams]
  )

  useEffect(() => {
    setSearchInput(q)
  }, [q])

  useEffect(() => {
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current)
    }
  }, [])

  // Genres (only those with comics) and featured titles, once.
  useEffect(() => {
    api
      .getComicGenres()
      .then((res) => {
        if (res.success) setGenres(res.data.filter((g) => (g.comicCount ?? 0) > 0))
      })
      .catch(console.error)

    api
      .getComicTitles({ featured: 'true' })
      .then((res) => {
        if (res.success) setFeatured(res.data)
      })
      .catch(console.error)
  }, [])

  // Filtered title list.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    api
      .getComicTitles({
        ...(genre ? { genre } : {}),
        ...(q ? { search: q } : {}),
        sort,
      })
      .then((res) => {
        if (cancelled) return
        if (!res.success) {
          setError('We could not load the library.')
          return
        }
        setTitles(res.data)
      })
      .catch(() => {
        if (!cancelled) setError('We could not load the library.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [genre, q, sort, reloadKey])

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      updateParams({ q: value.trim() || undefined })
    }, 300)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTimer.current) clearTimeout(searchTimer.current)
    updateParams({ q: searchInput.trim() || undefined })
  }

  const clearSearch = () => {
    setSearchInput('')
    if (searchTimer.current) clearTimeout(searchTimer.current)
    updateParams({ q: undefined })
  }

  const selectGenre = (slug: string) => {
    updateParams({ genre: slug || undefined })
  }

  const handleQuickLook = async (slug: string) => {
    try {
      const response = await api.getComic(slug)
      if (response.success) openModal(transformComic(response.data))
    } catch {
      toast.error('Failed to open title')
    }
  }

  const showFeatured = featured.length > 0 && !q && !genre && !loading
  // Titles appear in both the featured highlight and the full list.
  const grid = titles

  return (
    <main id="main-content">
      {/* Page hero */}
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">The library</p>
          <h1 className="lab-display v2-h2">Comic Library</h1>
          <p className="v2-lede">
            Cyberpunk futures and ancient myths — original African-inspired comics, ready to read in
            the browser.
          </p>
        </div>
      </header>

      {/* Sticky filter toolbar */}
      <section className="ink-toolbar" id="genres">
        <div className="lab-shell ink-toolbar-inner">
          <div className="ink-chips">
            <button
              type="button"
              onClick={() => selectGenre('')}
              className={`ink-chip${!genre ? ' is-active' : ''}`}
              aria-pressed={!genre}
            >
              All
            </button>
            {genres.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => selectGenre(g.slug)}
                className={`ink-chip${genre === g.slug ? ' is-active' : ''}`}
                aria-pressed={genre === g.slug}
              >
                {g.name}
              </button>
            ))}
          </div>

          <div className="ink-fields">
            <form onSubmit={handleSearchSubmit}>
              <div className="ink-field">
                <Search />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search titles…"
                  aria-label="Search titles"
                  className="ink-input"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    className="ink-clear"
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </form>
            <div className="ink-field ink-field--select">
              <select
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value })}
                aria-label="Sort titles"
                className="ink-select"
              >
                {sortOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown />
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      {showFeatured && (
        <section className="v2-section">
          <div className="lab-shell">
            <div className="v2-section-head">
              <h2 className="lab-display v2-h2">Featured titles</h2>
              <Link href="/comics?sort=-publishedAt" className="v2-link">
                Latest
              </Link>
            </div>
            <div className="ink-featured">
              {featured.slice(0, 2).map((title) => (
                <article key={title.id} className="ink-feature">
                  <div className="ink-feature-media">
                    <CoverImage
                      src={title.coverImage}
                      alt={title.seriesTitle}
                      fallbackTitle={title.seriesTitle}
                      fill
                      sizes="(min-width: 900px) 47vw, 100vw"
                    />
                  </div>
                  <div className="ink-feature-body">
                    <div>
                      <div className="ink-meta-row">
                        <span className="ink-badge ink-badge--accent">Featured</span>
                        <span className="ink-tag">{title.genres[0]?.name ?? 'Comic'}</span>
                      </div>
                      <h3 className="ink-feature-title">
                        <Link href={`/comics/${title.slug}`} className="ink-card-link">
                          {title.seriesTitle}
                        </Link>
                      </h3>
                      <p className="ink-card-desc">
                        {title.issueCount === 1
                          ? '1 issue available'
                          : `${title.issueCount} issues available`}
                      </p>
                    </div>
                    <div className="ink-card-foot">
                      <span className="ink-tag">
                        {title.latestIssueNumber ? `Latest · Issue ${title.latestIssueNumber}` : ''}
                      </span>
                      <span className="ink-read" aria-hidden="true">
                        Read <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ink-feature-quick"
                    onClick={() => handleQuickLook(title.slug)}
                    aria-label={`Quick look: ${title.seriesTitle}`}
                  >
                    Quick look
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All titles */}
      <section className="v2-section" id="comics">
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">{q ? 'Results' : 'All titles'}</h2>
            {!loading && !error && grid.length > 0 && (
              <span className="lab-mono">
                {grid.length} title{grid.length === 1 ? '' : 's'}
              </span>
            )}
          </div>

          {loading ? (
            <div className="ink-cards">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="ink-card">
                  <div className="ink-card-media ink-skel" />
                  <div className="ink-card-body">
                    <div className="ink-skel" style={{ height: 12, width: '40%' }} />
                    <div className="ink-skel" style={{ height: 22, width: '80%' }} />
                    <div className="ink-skel" style={{ height: 14, width: '60%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="ink-error">
              <p className="ink-desc">{error}</p>
              <button
                type="button"
                className="ink-loadmore"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Try again
              </button>
            </div>
          ) : grid.length === 0 ? (
            <p className="v2-lede">No titles match your filters.</p>
          ) : (
            <div className="ink-cards">
              {grid.map((title, index) => (
                <ComicCard
                  key={title.id}
                  title={title}
                  priority={index === 0}
                  onQuickLook={handleQuickLook}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="ink-cta">
        <div className="lab-shell">
          <h2>
            Ready to start your
            <br />
            next adventure?
          </h2>
          <p>
            Join readers discovering the best in African-inspired digital comics. New titles and
            issues added regularly.
          </p>
          <div className="lab-cta-row">
            <button
              type="button"
              onClick={() => document.getElementById('comics')?.scrollIntoView({ behavior: 'smooth' })}
              className="lab-btn lab-btn-accent"
            >
              Start reading now <ArrowRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('genres')?.scrollIntoView({ behavior: 'smooth' })}
              className="lab-btn lab-btn-ghost"
            >
              View all genres
            </button>
          </div>
        </div>
      </section>

      {selectedComic && (
        <ComicDetailModal comic={selectedComic} isOpen={isModalOpen} onClose={closeModal} />
      )}
    </main>
  )
}

function ComicsFallback() {
  return (
    <main id="main-content" className="ink-page-hero">
      <div className="lab-shell" style={{ textAlign: 'center', padding: '6rem 0' }}>
        <Loader2 className="ink-spin" style={{ width: 28, height: 28, margin: '0 auto 1rem' }} />
        <p className="lab-mono">Entering the library…</p>
      </div>
    </main>
  )
}

export default function ComicsPage() {
  return (
    <Suspense fallback={<ComicsFallback />}>
      <ComicsBrowser />
    </Suspense>
  )
}
