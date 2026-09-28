'use client'

import React, { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Search, Star, ChevronDown, ArrowRight, Loader2 } from 'lucide-react'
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

export default function ComicsPage() {
  const { selectedComic, isModalOpen, openModal, closeModal, navigateToComic } = useComicModal()

  const [comics, setComics] = useState<Comic[]>([])
  const [genres, setGenres] = useState<ApiGenre[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState('')
  const [sortBy, setSortBy] = useState('-createdAt')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    const fetchGenres = async () => {
      const res = await api.getComicGenres()
      if (res.success) setGenres(res.data)
    }
    fetchGenres().catch(console.error)
  }, [])

  const fetchComics = useCallback(
    async (isInitial = true) => {
      try {
        if (isInitial) setLoading(true)
        else setLoadingMore(true)

        const currentPage = isInitial ? 1 : page
        const response = await api.getComics({
          page: currentPage.toString(),
          limit: '12',
          sort: sortBy,
          status: 'published',
          ...(selectedGenre && { genre: selectedGenre }),
          ...(searchQuery && { search: searchQuery }),
        })

        if (response.success) {
          const transformed = response.data.map(transformComic)
          setComics((prev) => (isInitial ? transformed : [...prev, ...transformed]))
          if (response.pagination?.pages !== undefined) {
            setHasMore(currentPage < response.pagination.pages)
          }
        }
      } catch {
        toast.error('Failed to load comics')
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [page, sortBy, selectedGenre, searchQuery]
  )

  useEffect(() => {
    setPage(1)
    fetchComics(true).catch(console.error)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortBy, selectedGenre])

  useEffect(() => {
    if (page === 1) return
    fetchComics(false).catch(console.error)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
    fetchComics(true).catch(console.error)
  }

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) setPage((prev) => prev + 1)
  }

  const handleSelectIssue = async (slug: string) => {
    try {
      const response = await api.getComic(slug)
      if (response.success) {
        openModal(transformComic(response.data))
      }
    } catch {
      toast.error('Failed to open issue')
    }
  }

  const featured = comics.filter((c) => c.featured)
  const showFeatured = featured.length > 0 && !selectedGenre && !searchQuery

  if (loading && page === 1) {
    return (
      <main id="main-content" className="ink-page-hero">
        <div className="lab-shell" style={{ textAlign: 'center', padding: '6rem 0' }}>
          <Loader2 className="ink-spin" style={{ width: 28, height: 28, margin: '0 auto 1rem' }} />
          <p className="lab-mono">Entering the library…</p>
        </div>
      </main>
    )
  }

  return (
    <>
      <main id="main-content">
        {/* Page hero */}
        <header className="ink-page-hero">
          <div className="lab-shell">
            <p className="v2-kicker">The library</p>
            <h1 className="lab-display v2-h2">Comic Library</h1>
            <p className="v2-lede">
              Cyberpunk futures and ancient myths — original African-inspired comics,
              ready to read in the browser.
            </p>
          </div>
        </header>

        {/* Sticky filter toolbar */}
        <section className="ink-toolbar" id="genres">
          <div className="lab-shell ink-toolbar-inner">
            <div className="ink-chips">
              <button
                type="button"
                onClick={() => setSelectedGenre('')}
                className={`ink-chip${!selectedGenre ? ' is-active' : ''}`}
              >
                All
              </button>
              {genres.map((genre) => (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => setSelectedGenre(genre.slug)}
                  className={`ink-chip${selectedGenre === genre.slug ? ' is-active' : ''}`}
                >
                  {genre.name}
                </button>
              ))}
            </div>

            <div className="ink-fields">
              <form onSubmit={handleSearchSubmit}>
                <div className="ink-field">
                  <Search />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search comics…"
                    aria-label="Search comics"
                    className="ink-input"
                  />
                </div>
              </form>
              <div className="ink-field ink-field--select">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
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
              </div>
              <div className="ink-featured">
                {featured.slice(0, 2).map((comic) => (
                  <article key={comic.id} className="ink-feature">
                    <div className="ink-feature-media">
                      <Image src={comic.coverImage} alt={comic.title} fill sizes="(max-width: 900px) 100vw, 30vw" />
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
              <h2 className="lab-display v2-h2">All comics</h2>
              <span className="lab-mono">
                {comics.length} issue{comics.length === 1 ? '' : 's'}
              </span>
            </div>

            {comics.length === 0 ? (
              <p className="v2-lede">No comics match your filters.</p>
            ) : (
              <div className="ink-cards">
                {comics.map((comic) => (
                  <article key={comic.id} className="ink-card">
                    <div className="ink-card-media">
                      <Image src={comic.coverImage} alt={comic.title} fill sizes="(max-width: 560px) 100vw, 25vw" />
                    </div>
                    <div className="ink-card-body">
                      <div className="ink-meta-row">
                        <span className="ink-tag">{comic.genres[0]?.name ?? comic.availability}</span>
                        <span className="ink-tag" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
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

            {hasMore && (
              <div style={{ textAlign: 'center', marginTop: '3rem' }}>
                <button type="button" onClick={handleLoadMore} disabled={loadingMore} className="ink-loadmore">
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
              Join readers discovering the best in African-inspired digital comics.
              New issues and series added regularly.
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
      </main>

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
    </>
  )
}
