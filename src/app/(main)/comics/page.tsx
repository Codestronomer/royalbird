'use client'

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Search, Star, ChevronDown, ArrowRight, Loader2, X } from 'lucide-react'
import Image from 'next/image'

import ComicDetailModal from '~/components/comic/comicDetailPage'
import { useComicModal } from '~/hooks/useComicModal'
import { api } from '~/lib/api'
import type { ApiGenre, Comic } from '~/types/comics'
import { transformComic } from '~/lib/utils'
import toast from 'react-hot-toast'

const sortOptions = [
  { label: 'Newest First', value: '-createdAt' },
  { label: 'Most Popular', value: '-views' },
  { label: 'Highest Rated', value: '-averageRating' },
  { label: 'A to Z', value: 'title' },
]

const PAGE_SIZE = 12

function ComicsBrowser() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const q = searchParams.get('q') ?? ''
  const genre = searchParams.get('genre') ?? ''
  const sort = searchParams.get('sort') ?? '-createdAt'

  const { selectedComic, isModalOpen, openModal, closeModal, navigateToComic } = useComicModal()

  const [searchInput, setSearchInput] = useState(q)
  const [comics, setComics] = useState<Comic[]>([])
  const [featured, setFeatured] = useState<Comic[]>([])
  const [genres, setGenres] = useState<ApiGenre[]>([])
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const buildParams = useCallback(
    (p: number): Record<string, string> => ({
      page: String(p),
      limit: String(PAGE_SIZE),
      sort,
      status: 'published',
      ...(genre ? { genre } : {}),
      ...(q ? { search: q } : {}),
    }),
    [genre, q, sort]
  )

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

  // Keep the search box in sync with the URL (e.g. back/forward).
  useEffect(() => {
    setSearchInput(q)
  }, [q])

  useEffect(() => {
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current)
    }
  }, [])

  // Load genres (only those with comics) and the featured set once.
  useEffect(() => {
    api
      .getComicGenres()
      .then((res) => {
        if (res.success) setGenres(res.data.filter((g) => (g.comicCount ?? 0) > 0))
      })
      .catch(console.error)

    api
      .getFeaturedComics()
      .then((res) => {
        if (res.success) setFeatured(res.data.map(transformComic))
      })
      .catch(console.error)
  }, [])

  // Initial / filtered load.
  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    api
      .getComics(buildParams(1))
      .then((res) => {
        if (cancelled) return
        if (!res.success) {
          setError('We could not load the library.')
          return
        }
        setComics(res.data.map(transformComic))
        setTotal(res.pagination?.total ?? res.data.length)
        setHasMore(1 < (res.pagination?.pages ?? 1))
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
  }, [buildParams, reloadKey])

  // Load more.
  useEffect(() => {
    if (page === 1) return
    let cancelled = false
    setLoadingMore(true)

    api
      .getComics(buildParams(page))
      .then((res) => {
        if (cancelled || !res.success) return
        setComics((prev) => [...prev, ...res.data.map(transformComic)])
        setHasMore(page < (res.pagination?.pages ?? page))
      })
      .catch(() => {
        if (!cancelled) toast.error('Failed to load more comics')
      })
      .finally(() => {
        if (!cancelled) setLoadingMore(false)
      })

    return () => {
      cancelled = true
    }
  }, [page, buildParams])

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      updateParams({ q: value.trim() || undefined })
      setPage(1)
    }, 300)
  }

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTimer.current) clearTimeout(searchTimer.current)
    updateParams({ q: searchInput.trim() || undefined })
    setPage(1)
  }

  const clearSearch = () => {
    setSearchInput('')
    if (searchTimer.current) clearTimeout(searchTimer.current)
    updateParams({ q: undefined })
    setPage(1)
  }

  const selectGenre = (slug: string) => {
    updateParams({ genre: slug || undefined })
    setPage(1)
  }

  const handleSelectIssue = async (slug: string) => {
    try {
      const response = await api.getComic(slug)
      if (response.success) openModal(transformComic(response.data))
    } catch {
      toast.error('Failed to open issue')
    }
  }

  const showFeatured = featured.length > 0 && !q && !genre && !loading
  const featuredIds = new Set(showFeatured ? featured.map((c) => c.id) : [])
  const grid = comics.filter((c) => !featuredIds.has(c.id))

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
                  placeholder="Search comics…"
                  aria-label="Search comics"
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
                onChange={(e) => {
                  updateParams({ sort: e.target.value })
                  setPage(1)
                }}
                aria-label="Sort comics"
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
              <h2 className="lab-display v2-h2">Featured series</h2>
              <Link href="/comics?sort=-averageRating" className="v2-link">
                Top rated
              </Link>
            </div>
            <div className="ink-featured">
              {featured.slice(0, 2).map((comic) => (
                <article key={comic.id} className="ink-feature">
                  <div className="ink-feature-media">
                    <Image
                      src={comic.coverImage}
                      alt={comic.title}
                      fill
                      sizes="(max-width: 900px) 100vw, 30vw"
                    />
                  </div>
                  <div className="ink-feature-body">
                    <div>
                      <div className="ink-meta-row">
                        <span className="ink-badge ink-badge--accent">Featured</span>
                        <span className="ink-tag">{comic.genres[0]?.name ?? 'Story'}</span>
                      </div>
                      <h3 className="ink-feature-title">
                        <Link href={`/comics/${comic.slug}`} className="ink-card-link">
                          {comic.title}
                        </Link>
                      </h3>
                      <p className="ink-card-desc">{comic.description}</p>
                    </div>
                    <div className="ink-card-foot">
                      <span className="ink-tag">{comic.totalPages} pages</span>
                      <span className="ink-read">
                        Read <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ink-feature-quick"
                    onClick={() => openModal(comic)}
                    aria-label={`Quick look: ${comic.title}`}
                  >
                    Quick look
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All comics */}
      <section className="v2-section" id="comics">
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">{q ? 'Results' : 'All comics'}</h2>
            {!loading && !error && grid.length > 0 && (
              <span className="lab-mono">
                {grid.length} of {total}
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
            <p className="v2-lede">No comics match your filters.</p>
          ) : (
            <div className="ink-cards">
              {grid.map((comic) => (
                <article key={comic.id} className="ink-card">
                  <div className="ink-card-media">
                    <Image
                      src={comic.coverImage}
                      alt={comic.title}
                      fill
                      sizes="(max-width: 560px) 100vw, 25vw"
                    />
                  </div>
                  <div className="ink-card-body">
                    <div className="ink-meta-row">
                      <span className="ink-tag">{comic.genres[0]?.name ?? comic.availability}</span>
                      <span
                        className="ink-tag"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        <Star size={12} /> {comic.rating}
                      </span>
                    </div>
                    <h3 className="ink-card-title">
                      <Link href={`/comics/${comic.slug}`} className="ink-card-link">
                        {comic.title}
                      </Link>
                    </h3>
                    <p className="ink-card-desc">{comic.description}</p>
                    <div className="ink-card-foot">
                      <span className="ink-tag">№ {comic.issueNumber ?? '—'}</span>
                      <span className="ink-read">
                        Read <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ink-card-quick"
                    onClick={() => openModal(comic)}
                    aria-label={`Quick look: ${comic.title}`}
                  >
                    Quick look
                  </button>
                </article>
              ))}
            </div>
          )}

          {!loading && !error && hasMore && (
            <div style={{ textAlign: 'center', marginTop: '3rem' }}>
              <button
                type="button"
                onClick={() => setPage((prev) => prev + 1)}
                disabled={loadingMore}
                className="ink-loadmore"
              >
                {loadingMore ? <Loader2 size={16} className="ink-spin" /> : null}
                {loadingMore ? 'Loading…' : 'Load more comics'}
                {!loadingMore && <ArrowRight size={16} />}
              </button>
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
            Join readers discovering the best in African-inspired digital comics. New issues and
            series added regularly.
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
        <ComicDetailModal
          comic={selectedComic}
          isOpen={isModalOpen}
          onClose={closeModal}
          onNavigate={(direction) => navigateToComic(direction, comics)}
          onSelectIssue={handleSelectIssue}
          hasPrevious={comics.findIndex((c) => c.id === selectedComic.id) > 0}
          hasNext={comics.findIndex((c) => c.id === selectedComic.id) < comics.length - 1}
        />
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
