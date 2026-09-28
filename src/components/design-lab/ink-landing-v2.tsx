'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUp,
  Heart,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from 'lucide-react';
import { SiInstagram, SiTiktok, SiYoutube } from '@icons-pack/react-simple-icons';
import SiLinkedin from '~/components/icons/linkedin';
import { api } from '~/lib/api';
import { transformComic, transformPost } from '~/lib/utils';
import ArtSlideshow from '~/components/ink/art-slideshow';
import BrandLogo from '~/components/brand/logo';
import { FEATURED_ART } from '~/components/ink/featured-art';
import type { Comic } from '~/types/comics';
import type { BlogPost } from '~/types/blog';

type Scheme = 'light' | 'dark';
type Bg = 'paper' | 'white';

const NAV_LINKS = [
  { href: '/comics', label: 'Comics' },
  { href: '/blog', label: 'Journal' },
  { href: '/about', label: 'About' },
];

const SOCIALS = [
  { name: 'X', url: 'https://x.com/royalbirdcomics?s=21', icon: <X size={18} /> },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/royalbird_studios?igsh=OWIwZWZkMTliMjNv&utm_source=qr',
    icon: <SiInstagram size={18} />,
  },
  {
    name: 'YouTube',
    url: 'https://youtube.com/@royalbirdstudios?si=IVK9PqKD_ylLOhTn',
    icon: <SiYoutube size={18} />,
  },
  {
    name: 'TikTok',
    url: 'https://www.tiktok.com/@royalbirdcomics?_r=1&_t=ZS-92lrpSQclwF',
    icon: <SiTiktok size={18} />,
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/royal-bird-studios/',
    icon: <SiLinkedin size={18} />,
  },
];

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

interface InkLandingV2Props {
  initialComics?: Comic[];
  initialPosts?: BlogPost[];
}

export default function InkLandingV2({ initialComics, initialPosts }: InkLandingV2Props) {
  const pathname = usePathname();
  const [scheme, setScheme] = useState<Scheme>('light');
  const [bg, setBg] = useState<Bg>('paper');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);

  const [comics, setComics] = useState<Comic[]>(initialComics ?? []);
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts ?? []);
  const [loading, setLoading] = useState(!initialComics);

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [subState, setSubState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [subMessage, setSubMessage] = useState('');

  // Fallback fetch only when the server didn't provide initial data.
  useEffect(() => {
    if (initialComics) return;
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
  }, [initialComics]);

  // Close the mobile menu on route change and on Escape.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Scroll progress + back-to-top visibility (rAF-throttled, passive).
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      setShowTop(window.scrollY > window.innerHeight * 0.9);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Restrained scroll reveal — a few blocks only, once, then unobserved.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (targets.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.12 }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [comics.length, posts.length]);

  const scrollToTop = () => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  };

  const featured = comics[0];
  const heroCards = comics.slice(0, 3);
  const gridComics = comics.slice(1, 7);
  // The 2x2 splash only works when there are enough issues to fill the 4-col
  // bento; otherwise fall back to a simple grid (avoids empty ink cells).
  const useBento = gridComics.length >= 4;
  const folios = comics.slice(0, 3);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubState('sending');
    try {
      await api.subscribe(email.trim(), name.trim() || undefined);
      setSubState('done');
      setSubMessage('Check your inbox to confirm your subscription.');
      setEmail('');
      setName('');
    } catch {
      setSubState('error');
      setSubMessage('Something went wrong. Please try again.');
    }
  };

  return (
    <div
      ref={rootRef}
      className="lab lab-a v2"
      data-treatment="flat"
      data-bg={scheme === 'light' ? bg : undefined}
      data-scheme={scheme}
    >
      <a href="#main-content" className="v2-skip">
        Skip to content
      </a>

      {/* Nav */}
      <nav className="v2-nav" aria-label="Primary">
        <div className="lab-shell v2-nav-inner">
          <Link href="/" className="v2-nav-brand" aria-label="Royal Bird Studios — home">
            <BrandLogo dark={scheme === 'dark'} width={108} />
          </Link>

          <div className="v2-nav-links">
            {NAV_LINKS.map((link) => {
              const active =
                pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="v2-nav-right">
            <div className="v2-nav-review">
              <span className="v2-nav-review-label">Preview</span>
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
            </div>

            <span className="v2-nav-divider" aria-hidden="true" />

            <Link href="/comics" className="lab-btn lab-btn-accent v2-nav-cta">
              <span>Read comics</span>
              <span className="v2-btn-icon" aria-hidden="true">
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
            </Link>

            <button
              type="button"
              className="v2-nav-burger"
              aria-expanded={menuOpen}
              aria-controls="v2-nav-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? (
                <X className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div id="v2-nav-menu" className="v2-nav-menu">
            <div className="lab-shell">
              <div className="v2-nav-menu-links">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
              <div className="v2-nav-menu-review">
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
              </div>
            </div>
          </div>
        )}

        <div className="v2-progress" aria-hidden="true">
          <span ref={progressRef} />
        </div>
      </nav>

      <div className="lab-registration" aria-hidden="true" />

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

      {/* Latest issues — panel grid */}
      <section className="v2-section">
        <div className="lab-shell">
          <div className="v2-section-head" data-reveal>
            <h2 className="lab-display v2-h2">Latest issues</h2>
            <Link href="/comics" className="v2-link">
              All comics
            </Link>
          </div>

          {gridComics.length === 0 ? (
            <p className="v2-lede">
              {loading ? 'Loading issues…' : 'No issues published yet.'}
            </p>
          ) : (
            <div className={`v2-panels${useBento ? '' : ' is-simple'}`} data-reveal>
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

      {/* Featured art — large slideshow */}
      {comics.length > 0 && (
        <section className="v2-section">
          <div className="lab-shell">
            <div className="v2-section-head" data-reveal>
              <h2 className="lab-display v2-h2">Featured art</h2>
              <Link href="/comics" className="v2-link">
                All comics
              </Link>
            </div>
            <ArtSlideshow slides={FEATURED_ART} />
          </div>
        </section>
      )}

      {/* What we publish — asymmetric editorial split */}
      <section className="v2-section">
        <div className="lab-shell v2-props-layout" data-reveal>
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
            <div className="v2-section-head" data-reveal>
              <h2 className="lab-display v2-h2">From the journal</h2>
              <Link href="/blog" className="v2-link">
                All posts
              </Link>
            </div>
            <div className="v2-journal" data-reveal>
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

      {/* Footer — newsletter + directory */}
      <footer className="v2-footer">
        <div className="lab-shell">
          {/* Newsletter */}
          <div className="v2-footer-news" data-reveal>
            <div>
              <h2 className="lab-display v2-footer-h">Stay updated with new releases</h2>
              <p className="v2-footer-blurb">
                New issues, journal posts and behind-the-scenes notes. No spam.
              </p>
            </div>
            <form className="v2-footer-form" onSubmit={handleSubscribe}>
              <label className="v2-footer-label" htmlFor="footer-name">
                Your name <span className="v2-footer-optional">(optional)</span>
              </label>
              <input
                id="footer-name"
                name="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="v2-input"
                placeholder="Your name"
              />
              <label className="v2-footer-label" htmlFor="footer-email">
                Email address
              </label>
              <div className="v2-footer-form-row">
                <input
                  id="footer-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="v2-input"
                  placeholder="you@example.com"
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
                  className={`v2-form-msg ${subState === 'error' ? 'is-error' : 'is-ok'}`}
                  role="status"
                  aria-live="polite"
                >
                  {subMessage}
                </p>
              )}
              <p className="v2-footer-legal-note">
                By subscribing you agree to our <Link href="/privacy">Privacy Policy</Link>.
              </p>
            </form>
          </div>

          {/* Directory */}
          <div className="v2-footer-grid">
            <div className="v2-footer-brand">
              <BrandLogo dark={scheme === 'dark'} width={120} />
              <p className="v2-footer-note">
                Bringing a rich tapestry of stories, myths, and heroes to life through
                comics and authentic storytelling.
              </p>
              <ul className="v2-footer-social">
                {SOCIALS.map((social) => (
                  <li key={social.name}>
                    <a
                      href={social.url}
                      aria-label={social.name}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      {social.icon}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <nav className="v2-footer-col" aria-label="Explore">
              <h3 className="v2-footer-h3">Explore</h3>
              <ul>
                <li>
                  <Link href="/comics">Comics</Link>
                </li>
                <li>
                  <Link href="/blog">Journal</Link>
                </li>
                <li>
                  <Link href="/about">About</Link>
                </li>
                <li>
                  <Link href="/design-lab">Design Lab</Link>
                </li>
              </ul>
            </nav>

            <nav className="v2-footer-col" aria-label="Legal">
              <h3 className="v2-footer-h3">Legal</h3>
              <ul>
                <li>
                  <Link href="/privacy">Privacy</Link>
                </li>
                <li>
                  <Link href="/terms">Terms</Link>
                </li>
                <li>
                  <Link href="/privacy#cookies">Cookies</Link>
                </li>
              </ul>
            </nav>

            <div className="v2-footer-col">
              <h3 className="v2-footer-h3">Contact</h3>
              <ul className="v2-footer-contact">
                <li>
                  <Mail className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  <a href="mailto:royalbirdstudios0@gmail.com">
                    royalbirdstudios0@gmail.com
                  </a>
                </li>
                <li>
                  <Phone className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  <a href="tel:+2347038213288">+234 (0703) 821-3288</a>
                </li>
                <li>
                  <MapPin className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>Abuja, Nigeria</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="v2-footer-bottom">
            <span>
              © <span suppressHydrationWarning>{new Date().getFullYear()}</span> Royal Bird
              Studios. All rights reserved.
            </span>
            <span className="v2-footer-made">
              Made with
              <Heart className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              for storytelling enthusiasts
            </span>
            <span className="v2-footer-lab">
              Ink &amp; Panel — revised variant ·{' '}
              <Link href="/design-lab">Design Lab</Link>
            </span>
          </div>
        </div>
      </footer>

      <button
        type="button"
        className={`v2-top${showTop ? ' is-visible' : ''}`}
        onClick={scrollToTop}
        aria-label="Back to top"
        tabIndex={showTop ? 0 : -1}
      >
        <ArrowUp className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  );
}
