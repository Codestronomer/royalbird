'use client'

import Link from 'next/link'
import Image from 'next/image'
import React, { useEffect, useRef } from 'react'
import type { BlogPost } from '~/types/blog'
import { useBlog } from '~/hooks/useBlog'
import ErrorMessage from '~/components/ui/errorMessage'

const FeaturedPost = ({ post }: { post: BlogPost }) => (
  <article className="ink-featured-post">
    <Link href={`/blog/${post.slug}`} className="ink-featured-post-media" aria-label={post.title}>
      <Image src={post.image} alt={post.title} fill sizes="(max-width: 900px) 100vw, 60vw" priority />
    </Link>
    <div className="ink-featured-post-body">
      <div className="ink-meta-row">
        <span className="ink-badge ink-badge--accent">Featured</span>
        <span className="ink-tag">{post.category}</span>
      </div>
      <h2 className="ink-featured-post-title">
        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
      </h2>
      <p className="ink-desc">{post.description}</p>
      <div className="ink-meta-row">
        <span className="ink-tag">{post.author}</span>
        <span className="ink-tag">{post.date}</span>
      </div>
    </div>
  </article>
)

const BlogCard = ({ post }: { post: BlogPost }) => (
  <Link href={`/blog/${post.slug}`} className="ink-card">
    <div className="ink-card-media">
      <Image src={post.image} alt={post.title} fill sizes="(max-width: 560px) 100vw, 33vw" />
    </div>
    <div className="ink-card-body">
      <span className="ink-tag">{post.category}</span>
      <h3 className="ink-card-title">{post.title}</h3>
      <p className="ink-card-desc">{post.description}</p>
      <div className="ink-card-foot">
        <span className="ink-tag">{post.author}</span>
        <span className="ink-read">{post.date}</span>
      </div>
    </div>
  </Link>
)

export default function BlogPage() {
  const [searchQuery, setSearchQuery] = React.useState('')
  const [currentPage, setCurrentPage] = React.useState(1)
  const [postsPerPage] = React.useState(9)

  const [selectedCategory, setSelectedCategory] = React.useState('')
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { posts, loading, error, featuredPost, categories, refetchPosts, searchPosts, fetchByCategory, clearSearch } =
    useBlog()

  const indexOfLastPost = currentPage * postsPerPage
  const indexOfFirstPost = indexOfLastPost - postsPerPage
  const currentPosts = posts.slice(indexOfFirstPost, indexOfLastPost)
  const totalPages = Math.ceil(posts.length / postsPerPage)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedCategory])

  useEffect(() => {
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current)
    }
  }, [])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setSelectedCategory('')

    if (searchTimer.current) clearTimeout(searchTimer.current)

    if (query.trim().length < 2) {
      clearSearch()
      return
    }

    searchTimer.current = setTimeout(() => {
      searchPosts(query).catch((err) => {
        console.error('Search error:', err)
      })
    }, 300)
  }

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category)
    setSearchQuery('')
    if (searchTimer.current) clearTimeout(searchTimer.current)
    fetchByCategory(category).catch((err) => {
      console.error('Category filter error:', err)
    })
  }

  const handleClearSearch = () => {
    setSearchQuery('')
    setSelectedCategory('')
    clearSearch()
  }

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (error) {
    return <ErrorMessage message={error} onRetry={refetchPosts} />
  }

  return (
    <div id="main-content">
      {/* Page hero */}
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">The journal</p>
          <h1 className="lab-display v2-h2">Journal</h1>
          <p className="v2-lede">
            Notes from the studio — process, stories and the craft behind Royal Bird.
          </p>
        </div>
      </header>

      {/* Featured post */}
      {!searchQuery && featuredPost && !loading && (
        <section className="v2-section" style={{ paddingTop: 0 }}>
          <div className="lab-shell">
            <FeaturedPost post={featuredPost} />
          </div>
        </section>
      )}

      {/* Main content */}
      <section className="v2-section" style={{ paddingTop: 0 }}>
        <div className="lab-shell">
          {/* Toolbar */}
          <div className="ink-toolbar-inner" style={{ position: 'static', borderTop: 0, borderBottom: '2px solid var(--rule)', marginBottom: '2.5rem' }}>
            <div className="ink-field">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search posts…"
                aria-label="Search posts"
                className="ink-input"
              />
            </div>

            <div className="ink-fields">
              <span className="lab-mono">
                {posts.length} post{posts.length === 1 ? '' : 's'}
              </span>
              {categories.length > 0 && (
                <select
                  value={selectedCategory}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  aria-label="Filter by category"
                  className="ink-select"
                >
                  <option value="">All categories</option>
                  {categories.map((category) => (
                    <option key={category.name} value={category.name}>
                      {category.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="v2-section-head" style={{ marginBottom: '1.75rem' }}>
            <h2 className="lab-display v2-h2">
              {searchQuery ? `Results for “${searchQuery}”` : 'Latest posts'}
            </h2>
          </div>

          {loading ? (
            <div className="ink-cards">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="ink-card">
                  <div className="ink-card-media" />
                  <div className="ink-card-body">
                    <div style={{ height: 12, width: '40%', background: 'var(--hairline)' }} />
                    <div style={{ height: 22, width: '80%', background: 'var(--hairline)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : currentPosts.length > 0 ? (
            <>
              <div className="ink-cards">
                {currentPosts.map((post) => (
                  <BlogCard key={post.slug} post={post} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="ink-pager">
                  <button
                    type="button"
                    className="ink-loadmore"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    Prev
                  </button>
                  <span className="lab-mono">
                    Page {currentPage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="ink-loadmore"
                    disabled={currentPage >= totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div style={{ padding: '4rem 0', textAlign: 'center' }}>
              <h3 className="lab-display v2-h2" style={{ fontSize: '1.75rem' }}>
                {searchQuery ? 'No matching posts' : 'No posts yet'}
              </h3>
              <p className="v2-lede" style={{ margin: '1rem auto 0' }}>
                {searchQuery
                  ? 'Try a different search term or browse a category.'
                  : 'Check back soon for new articles.'}
              </p>
              {searchQuery && (
                <button type="button" onClick={handleClearSearch} className="ink-loadmore" style={{ marginTop: '1.5rem' }}>
                  Clear search
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      {!searchQuery && categories.length > 0 && (
        <section className="v2-section">
          <div className="lab-shell">
            <div className="v2-section-head">
              <h2 className="lab-display v2-h2">Browse by category</h2>
            </div>
            <div className="ink-chips">
              {categories.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  className={`ink-chip${selectedCategory === category.name ? ' is-active' : ''}`}
                  onClick={() => handleCategoryChange(category.name)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
