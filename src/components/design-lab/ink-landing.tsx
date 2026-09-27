'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { api } from '~/lib/api';
import { transformComic, transformPost } from '~/lib/utils';
import type { Comic } from '~/types/comics';
import type { BlogPost } from '~/types/blog';

const LOGO_URL =
  'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCbpaNxYJTjwQiehyaprgucNE83TskxCXJonmI';

type Scheme = 'light' | 'dark';
type Bg = 'paper' | 'white';

export default function InkLanding() {
  const [scheme, setScheme] = useState<Scheme>('light');
  const [bg, setBg] = useState<Bg>('paper');

  const [comics, setComics] = useState<Comic[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [subState, setSubState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      api.getComics({ status: 'published', limit: '7', sort: '-createdAt' }),
      api.getBlogPosts({ status: 'published', limit: '3' }),
    ])
      .then(([comicsRes, postsRes]) => {
        if (cancelled) return;
        if (comicsRes.success && Array.isArray(comicsRes.data)) {
          setComics(comicsRes.data.map(transformComic));
        }
        if (postsRes.success && Array.isArray(postsRes.data)) {
          setPosts(postsRes.data.map(transformPost));
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const featured = comics[0];
  const gridComics = comics.slice(1, 7);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubState('sending');
    try {
      await api.subscribe(email.trim());
      setSubState('done');
      setSubMessage('Check your inbox to confirm your subscription.');
      setEmail('');
    } catch {
      setSubState('error');
      setSubMessage('Something went wrong. Please try again.');
    }
  };

  return (
    <div
      className="lab lab-a"
      data-treatment="signature"
      data-bg={scheme === 'light' ? bg : undefined}
      data-scheme={scheme}
    >
      {/* Nav */}
      <nav className="lab-nav">
        <div className="lab-shell lab-nav-inner">
          <Link href="/" className="lab-brand" aria-label="Royal Bird Studios">
            <span className="lab-logo-chip">
              <Image
                src={LOGO_URL}
                alt="Royal Bird Studios"
                width={108}
                height={44}
                className="lab-logo"
                priority
              />
            </span>
          </Link>

          <div className="lab-navlinks">
            <Link href="/comics">Comics</Link>
            <Link href="/blog">Journal</Link>
            <Link href="/about">About</Link>
          </div>

          <div className="lab-controls">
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
            <Link href="/comics" className="lab-btn lab-btn-accent">
              Read comics
            </Link>
          </div>
        </div>
      </nav>

      <div className="lab-registration" aria-hidden="true" />

      {/* Hero */}
      <header className="ink-hero">
        <div className="lab-shell ink-hero-grid">
          <div>
            <p className="lab-mono ink-kicker">African-inspired comics</p>
            <h1 className="lab-display ink-h1">
              Where legends
              <br />
              come to life
            </h1>
            <p className="ink-lede">
              Myths, cities and futures from across the continent — drawn, lettered
              and published by Royal Bird Studios.
            </p>
            <div className="lab-cta-row">
              {featured ? (
                <Link
                  href={`/comics/${featured.slug}/read`}
                  className="lab-btn lab-btn-accent"
                >
                  Read latest issue
                </Link>
              ) : (
                <Link href="/comics" className="lab-btn lab-btn-accent">
                  Read comics
                </Link>
              )}
              <Link href="/comics" className="lab-btn lab-btn-ghost">
                Browse the library
              </Link>
            </div>
            <p className="ink-meta lab-mono">
              {loading ? 'Loading issues…' : `${comics.length} issues available`}
            </p>
          </div>

          <div className="ink-hero-art">
            <figure className="lab-cover ink-cover">
              {featured?.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={featured.coverImage} alt={featured.title} />
              ) : (
                <div className="ink-cover-empty lab-mono">Cover art</div>
              )}
            </figure>
            <div className="ink-hero-caption lab-mono">
              <span>{featured?.seriesTitle ?? 'Breach'}</span>
              <span>#{featured?.issueNumber ?? '02'}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Latest issues */}
      <section className="ink-section">
        <div className="lab-shell">
          <div className="ink-section-head">
            <h2 className="lab-display ink-h2">Latest issues</h2>
            <Link href="/comics" className="lab-mono ink-more">
              All comics →
            </Link>
          </div>

          {gridComics.length === 0 ? (
            <p className="ink-lede">
              {loading ? 'Loading issues…' : 'No issues published yet.'}
            </p>
          ) : (
            <div className="ink-grid">
              {gridComics.map((comic) => (
                <Link
                  key={comic.id ?? comic.slug}
                  href={`/comics/${comic.slug}/read`}
                  className="lab-card ink-card"
                >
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
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* What we publish */}
      <section className="ink-section">
        <div className="lab-shell">
          <h2 className="lab-display ink-h2">What we publish</h2>
          <div className="ink-props">
            {[
              {
                n: '01',
                title: 'Rooted in Africa',
                body: 'Myths, cities and futures from across the continent.',
              },
              {
                n: '02',
                title: 'Original art',
                body: 'Every page drawn and lettered for Royal Bird Studios.',
              },
              {
                n: '03',
                title: 'Digital-first',
                body: 'Read in the browser on any device, no app required.',
              },
            ].map((prop) => (
              <div key={prop.n} className="ink-prop">
                <span className="lab-mono ink-prop-num">{prop.n}</span>
                <h3 className="lab-display ink-prop-title">{prop.title}</h3>
                <p className="ink-prop-body">{prop.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Journal */}
      {posts.length > 0 && (
        <section className="ink-section">
          <div className="lab-shell">
            <div className="ink-section-head">
              <h2 className="lab-display ink-h2">From the journal</h2>
              <Link href="/blog" className="lab-mono ink-more">
                All posts →
              </Link>
            </div>
            <div className="ink-journal">
              {posts.slice(0, 3).map((post) => (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="ink-journal-item">
                  <p className="lab-mono ink-kicker">{post.category}</p>
                  <h3 className="ink-journal-title">{post.title}</h3>
                  <p className="ink-journal-desc">{post.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Newsletter */}
      <section className="ink-section">
        <div className="lab-shell ink-newsletter">
          <div>
            <h2 className="lab-display ink-h2">New issues in your inbox</h2>
            <p className="ink-lede">
              Release announcements and behind-the-scenes notes. No spam.
            </p>
          </div>
          <form className="ink-form" onSubmit={handleSubscribe} noValidate>
            <label className="lab-mono ink-label" htmlFor="ink-email">
              Email address
            </label>
            <div className="ink-form-row">
              <input
                id="ink-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="ink-input"
              />
              <button
                type="submit"
                className="lab-btn lab-btn-accent"
                disabled={subState === 'sending'}
              >
                {subState === 'sending' ? 'Subscribing…' : 'Subscribe'}
              </button>
            </div>
            {subState !== 'idle' && subMessage && (
              <p
                className={`ink-form-msg lab-mono ${subState === 'error' ? 'is-error' : 'is-ok'}`}
                role="status"
                aria-live="polite"
              >
                {subMessage}
              </p>
            )}
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="ink-footer">
        <div className="lab-shell ink-footer-grid">
          <div>
            <span className="lab-logo-chip">
              <Image
                src={LOGO_URL}
                alt="Royal Bird Studios"
                width={96}
                height={39}
                className="lab-logo"
              />
            </span>
            <p className="ink-footer-note">
              African-inspired comics. © {new Date().getFullYear()} Royal Bird Studios.
            </p>
          </div>
          <nav className="ink-footer-nav">
            <Link href="/comics">Comics</Link>
            <Link href="/blog">Journal</Link>
            <Link href="/about">About</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
          <p className="lab-mono ink-footer-lab">
            Direction A preview · <Link href="/design-lab">Design Lab</Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
