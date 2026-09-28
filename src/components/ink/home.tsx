'use client';

import Link from 'next/link';
import Image from 'next/image';
import ArtSlideshow from '~/components/design-lab/art-slideshow';
import { FEATURED_ART } from '~/components/design-lab/featured-art';
import type { Comic } from '~/types/comics';
import type { BlogPost } from '~/types/blog';

interface HomeProps {
  comics: Comic[];
  posts: BlogPost[];
}

const PROPS = [
  {
    title: 'Rooted in Africa',
    body: 'Myths, cities and futures from across the continent.',
  },
  {
    title: 'Original art',
    body: 'Every page drawn and lettered for Royal Bird Studios.',
  },
  {
    title: 'Digital-first',
    body: 'Read in the browser on any device, no app required.',
  },
];

export default function Home({ comics, posts }: HomeProps) {
  const featured = comics[0];
  const heroCards = comics.slice(0, 3);
  const gridComics = comics.slice(1, 7);
  const useBento = gridComics.length >= 4;
  const folios = comics.slice(0, 3);

  return (
    <main>
      {/* Hero */}
      <header className="v2-hero" id="main-content">
        <div className="lab-shell v2-hero-grid">
          <div className="v2-hero-copy">
            <p className="v2-kicker">African-inspired comics</p>
            <h1 className="lab-display v2-h1">
              Where legends
              <br />
              come to life
            </h1>
            <p className="v2-lede">
              Myths, cities and futures from across the continent — drawn, lettered
              and published by Royal Bird Studios.
            </p>
            <div className="lab-cta-row">
              <Link
                href={featured ? `/comics/${featured.slug}/read` : '/comics'}
                className="lab-btn lab-btn-accent"
              >
                Read latest issue
              </Link>
              <Link href="/comics" className="lab-btn lab-btn-ghost">
                Browse the library
              </Link>
            </div>

            {folios.length > 0 && (
              <ul className="v2-folios">
                {folios.map((comic) => (
                  <li key={comic.id ?? comic.slug}>
                    <span className="v2-folio">№ {comic.issueNumber ?? '—'}</span>
                    <Link href={`/comics/${comic.slug}/read`}>{comic.title}</Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="v2-hero-panel">
            <span className="v2-crop tl" aria-hidden="true" />
            <span className="v2-crop tr" aria-hidden="true" />
            <span className="v2-crop bl" aria-hidden="true" />
            <span className="v2-crop br" aria-hidden="true" />

            <div className="v2-stack">
              {heroCards.length === 0 ? (
                <div className="v2-stack-card is-front">
                  <div className="v2-cover-empty">Cover art</div>
                </div>
              ) : (
                heroCards.map((comic, index) => (
                  <Link
                    key={comic.id ?? comic.slug}
                    href={`/comics/${comic.slug}/read`}
                    className={`v2-stack-card ${
                      index === 0 ? 'is-front' : index === 1 ? 'is-left' : 'is-right'
                    }`}
                    aria-label={`${comic.title}${comic.issueNumber != null ? `, issue ${comic.issueNumber}` : ''}`}
                  >
                    {comic.coverImage ? (
                      <Image
                        src={comic.coverImage}
                        alt=""
                        fill
                        sizes="(max-width: 560px) 60vw, 30vw"
                        quality={80}
                        priority={index === 0}
                      />
                    ) : (
                      <div className="v2-cover-empty">Cover art</div>
                    )}
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Featured art */}
      {FEATURED_ART.length > 0 && (
        <section className="v2-section">
          <div className="lab-shell">
            <div className="v2-section-head">
              <h2 className="lab-display v2-h2">Featured art</h2>
              <Link href="/comics" className="v2-link">
                All comics
              </Link>
            </div>
            <ArtSlideshow slides={FEATURED_ART} />
          </div>
        </section>
      )}

      {/* Latest issues */}
      <section className="v2-section">
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">Latest issues</h2>
            <Link href="/comics" className="v2-link">
              All comics
            </Link>
          </div>

          {gridComics.length === 0 ? (
            <p className="v2-lede">No issues published yet.</p>
          ) : (
            <div className={`v2-panels${useBento ? '' : ' is-simple'}`}>
              {gridComics.map((comic, index) => (
                <Link
                  key={comic.id ?? comic.slug}
                  href={`/comics/${comic.slug}/read`}
                  className={`v2-panel${useBento && index === 0 ? ' is-splash' : ''}`}
                >
                  {comic.coverImage ? (
                    <Image
                      src={comic.coverImage}
                      alt={comic.title}
                      fill
                      sizes={
                        useBento && index === 0
                          ? '(max-width: 560px) 100vw, (max-width: 900px) 100vw, 50vw'
                          : useBento
                            ? '(max-width: 560px) 100vw, (max-width: 900px) 50vw, 25vw'
                            : '(max-width: 560px) 100vw, 50vw'
                      }
                      quality={75}
                    />
                  ) : null}
                  <div className="v2-panel-meta">
                    <div className="v2-panel-meta-main">
                      <span className="v2-folio">№ {comic.issueNumber ?? '—'}</span>
                      <h3 className="v2-panel-title">{comic.title}</h3>
                    </div>
                    <span className="v2-panel-read" aria-hidden="true">
                      Read issue
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* What we publish */}
      <section className="v2-section">
        <div className="lab-shell v2-props-layout">
          <div className="v2-props-lead">
            <p className="v2-kicker">What we publish</p>
            <h2 className="lab-display v2-h2">Stories from the continent, printed in ink</h2>
            <p className="v2-lede">
              Royal Bird is an independent comic studio. We write, draw and letter
              original African-inspired comics and publish them here.
            </p>
          </div>
          <ul className="v2-props-list">
            {PROPS.map((prop) => (
              <li key={prop.title} className="v2-prop">
                <span className="v2-prop-mark" aria-hidden="true" />
                <h3 className="lab-display v2-prop-title">{prop.title}</h3>
                <p className="v2-prop-body">{prop.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Journal */}
      {posts.length > 0 && (
        <section className="v2-section">
          <div className="lab-shell">
            <div className="v2-section-head">
              <h2 className="lab-display v2-h2">From the journal</h2>
              <Link href="/blog" className="v2-link">
                All posts
              </Link>
            </div>
            <div className="v2-journal">
              {posts.slice(0, 3).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="v2-journal-item">
                  <div className="v2-journal-media">
                    {post.image ? (
                      <Image
                        src={post.image}
                        alt=""
                        fill
                        sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 33vw"
                        quality={75}
                      />
                    ) : null}
                  </div>
                  <p className="v2-kicker">{post.category}</p>
                  <h3 className="v2-journal-title">{post.title}</h3>
                  <p className="v2-journal-desc">{post.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
