'use client';

import { useState } from 'react';
import Link from 'next/link';
import BrandLogo from '~/components/brand/logo';
import type { Comic } from '~/types/comics';
import type { LabDirectionMeta } from './lab-data';

interface ShowcaseProps {
  meta: LabDirectionMeta;
  comics: Comic[];
  loading?: boolean;
}

type Treatment = 'signature' | 'flat';

export default function DesignLabShowcase({ meta, comics, loading = false }: ShowcaseProps) {
  const featured = comics[0];
  const [treatment, setTreatment] = useState<Treatment>('signature');
  const [bg, setBg] = useState<'paper' | 'white'>('paper');
  const [scheme, setScheme] = useState<'light' | 'dark'>('light');
  const isInk = meta.id === 'a';

  return (
    <div
      className={`lab lab-${meta.id}`}
      data-treatment={isInk ? treatment : undefined}
      data-bg={isInk && scheme === 'light' ? bg : undefined}
      data-scheme={isInk ? scheme : undefined}
    >
      {/* Nav */}
      <nav className="lab-nav">
        <div className="lab-shell lab-nav-inner">
          <Link href="/design-lab" className="lab-brand" aria-label="Royal Bird Studios">
            {isInk ? (
              <BrandLogo dark={scheme === 'dark'} width={108} />
            ) : (
              'ROYAL BIRD'
            )}
          </Link>
          <div className="lab-navlinks">
            <a href="#hero">Comics</a>
            <a href="#grid">Journal</a>
            <a href="#issue">About</a>
            <a href="#reader">Read</a>
          </div>
          <div className="lab-controls">
            {isInk && (
              <>
                <div className="lab-toggle" role="group" aria-label="Gradient treatment">
                  <button
                    type="button"
                    data-active={treatment === 'signature'}
                    aria-pressed={treatment === 'signature'}
                    onClick={() => setTreatment('signature')}
                  >
                    Signature
                  </button>
                  <button
                    type="button"
                    data-active={treatment === 'flat'}
                    aria-pressed={treatment === 'flat'}
                    onClick={() => setTreatment('flat')}
                  >
                    Flat
                  </button>
                </div>

                {scheme === 'light' && (
                  <div className="lab-toggle" role="group" aria-label="Background">
                    <button
                      type="button"
                      data-active={bg === 'paper'}
                      aria-pressed={bg === 'paper'}
                      onClick={() => setBg('paper')}
                    >
                      Paper
                    </button>
                    <button
                      type="button"
                      data-active={bg === 'white'}
                      aria-pressed={bg === 'white'}
                      onClick={() => setBg('white')}
                    >
                      White
                    </button>
                  </div>
                )}

                <div className="lab-toggle" role="group" aria-label="Colour scheme">
                  <button
                    type="button"
                    data-active={scheme === 'light'}
                    aria-pressed={scheme === 'light'}
                    onClick={() => setScheme('light')}
                  >
                    Light
                  </button>
                  <button
                    type="button"
                    data-active={scheme === 'dark'}
                    aria-pressed={scheme === 'dark'}
                    onClick={() => setScheme('dark')}
                  >
                    Dark
                  </button>
                </div>
              </>
            )}
            <span className="lab-mono lab-tag">Direction {meta.id.toUpperCase()}</span>
          </div>
        </div>
      </nav>

      {isInk && <div className="lab-registration" aria-hidden="true" />}

      {/* Hero */}
      <header id="hero" className="lab-hero">
        <div className="lab-shell lab-hero-grid">
          <div>
            <p className="lab-mono lab-eyebrow">
              <span>Issue #{featured?.issueNumber ?? '02'}</span>
              <span aria-hidden="true">•</span>
              <span>{featured?.seriesTitle ?? 'Breach'}</span>
            </p>
            <h1 className="lab-display lab-title">
              {featured?.title ?? 'Breach'}
            </h1>
            <p className="lab-lede">
              {featured?.description ??
                'A young woman scarred by a tragic past teams up with a thief to challenge an oppressive regime — a daring mission into the High Rise City.'}
            </p>
            <div className="lab-cta-row">
              <a className="lab-btn lab-btn-accent" href="#reader">
                Read latest issue
              </a>
              <a className="lab-btn lab-btn-ghost" href="#grid">
                Browse the library
              </a>
            </div>
            <div className="lab-meta lab-mono">
              <span>{featured?.availability ?? 'Ongoing'}</span>
              <span>{featured?.totalPages ?? 24} pages</span>
              <span>{featured?.rating ? `${featured.rating}/5` : 'New'}</span>
            </div>
          </div>

          <figure className="lab-cover">
            {featured?.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={featured.coverImage} alt={featured.title} />
            ) : (
              <div style={{ display: 'grid', placeItems: 'center', height: '100%' }}>
                <span className="lab-mono">Cover art</span>
              </div>
            )}
          </figure>
        </div>
      </header>

      {/* Issue grid */}
      <section id="grid" className="lab-section">
        <div className="lab-shell">
          <div className="lab-section-head">
            <h2 className="lab-section-title lab-display">Featured issues</h2>
            <span className="lab-mono">Showing {comics.length}</span>
          </div>

          {comics.length === 0 ? (
            <p className="lab-lede">
              {loading
                ? 'Loading live comics…'
                : 'No comics available from the API right now. Start the backend and refresh.'}
            </p>
          ) : (
            <div className="lab-grid">
              {comics.slice(0, 4).map((comic) => (
                <article key={comic.id ?? comic.slug} className="lab-card">
                  <div className="lab-card-cover">
                    {comic.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={comic.coverImage} alt={comic.title} loading="lazy" />
                    ) : null}
                  </div>
                  <div className="lab-card-body">
                    <p className="lab-mono lab-card-tag">
                      #{comic.issueNumber ?? '—'} · {comic.genres?.[0]?.name ?? 'Story'}
                    </p>
                    <h3 className="lab-card-title">{comic.title}</h3>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Issue detail header */}
      <section id="issue" className="lab-section">
        <div className="lab-shell">
          <div className="lab-issue">
            <figure className="lab-cover">
              {featured?.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={featured.coverImage} alt={featured.title} loading="lazy" />
              ) : null}
            </figure>
            <div>
              <p className="lab-mono lab-eyebrow">Series · {featured?.seriesTitle ?? 'Breach'}</p>
              <h2 className="lab-display" style={{ fontSize: 'clamp(34px, 5vw, 56px)', margin: 0 }}>
                {featured?.title ?? 'Breach'} — Issue {featured?.issueNumber ?? '02'}
              </h2>
              <div className="lab-issue-meta lab-mono">
                <span>{featured?.writer ?? 'Writer'}</span>
                <span aria-hidden="true">•</span>
                <span>{featured?.artist ?? 'Artist'}</span>
                <span aria-hidden="true">•</span>
                <span>{featured?.ageRating ?? '13+'}</span>
              </div>
              <a className="lab-btn" href="#reader">
                Read this issue
              </a>
            </div>
          </div>
        </div>
      </section>

      {isInk && <div className="lab-registration" aria-hidden="true" />}

      {/* Reader chrome */}
      <section id="reader" className="lab-section">
        <div className="lab-shell">
          <div className="lab-section-head">
            <h2 className="lab-section-title lab-display">Reader</h2>
            <span className="lab-mono">Experience mode</span>
          </div>

          <div className="lab-reader">
            <div className="lab-reader-top">
              <span>{featured?.title ?? 'Breach'} · Issue {featured?.issueNumber ?? '02'}</span>
              <span className="lab-reader-controls lab-mono">
                <span aria-hidden="true">◀</span>
                <span>3 / {featured?.totalPages ?? 24}</span>
                <span aria-hidden="true">▶</span>
                <span aria-hidden="true">⛶</span>
              </span>
            </div>
            <div className="lab-reader-page">
              {featured?.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={featured.coverImage} alt="Sample page" loading="lazy" />
              ) : (
                <span className="lab-mono">Page 3</span>
              )}
            </div>
            <div className="lab-reader-bar">
              <span />
            </div>
          </div>
        </div>
      </section>

      {/* Spec footer */}
      <footer className="lab-foot">
        <div className="lab-shell lab-foot-grid">
          <div>
            <h3 className="lab-display" style={{ fontSize: 28, margin: '0 0 8px' }}>
              {meta.name}
            </h3>
            <p className="lab-lede" style={{ fontSize: 16, margin: '0 0 16px' }}>
              {meta.description}
            </p>
            <Link className="lab-btn lab-btn-ghost" href="/design-lab">
              ← Back to all directions
            </Link>
          </div>

          <div>
            <p className="lab-mono">Typefaces</p>
            <ul className="lab-list">
              {meta.fonts.map((font) => (
                <li key={font}>{font}</li>
              ))}
            </ul>
            <p className="lab-mono" style={{ marginTop: 20 }}>
              Principles
            </p>
            <ul className="lab-list">
              {meta.principles.map((principle) => (
                <li key={principle}>{principle}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="lab-mono">Palette</p>
            <div className="lab-swatches">
              {meta.palette.map((swatch) => (
                <div className="lab-swatch" key={swatch.hex}>
                  <span style={{ background: swatch.hex }} />
                  <small>{swatch.name}</small>
                </div>
              ))}
            </div>
            <p className="lab-mono" style={{ marginTop: 20 }}>
              Watch out
            </p>
            <p className="lab-lede" style={{ fontSize: 14 }}>
              {meta.risk}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
