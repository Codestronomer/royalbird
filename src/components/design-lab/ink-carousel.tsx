'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import type { Comic } from '~/types/comics';

interface InkCarouselProps {
  comics: Comic[];
  autoplayInterval?: number;
}

/**
 * Ink & Panel carousel.
 * Improvements over the original: native scroll-snap track (real swipe/drag),
 * keyboard support, labelled controls, progress + active index, autoplay that
 * pauses on hover/focus and is disabled under prefers-reduced-motion.
 */
export default function InkCarousel({ comics, autoplayInterval = 5000 }: InkCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const slideStep = useCallback(() => {
    const track = trackRef.current;
    const slide = track?.querySelector<HTMLElement>('[data-slide]');
    if (!slide) return { step: 0, max: 0 };
    const gap = 16;
    return {
      step: slide.offsetWidth + gap,
      max: track ? track.scrollWidth - track.clientWidth : 0,
    };
  }, []);

  const scrollToIndex = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track) return;
      const { step } = slideStep();
      const clamped = Math.max(0, Math.min(index, comics.length - 1));
      track.scrollTo({
        left: clamped * step,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    },
    [comics.length, reducedMotion, slideStep]
  );

  // rAF-throttled so scrolling the track doesn't re-render on every tick.
  const handleScroll = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track) return;
      const { step, max } = slideStep();
      setProgress(max > 0 ? Math.min(1, track.scrollLeft / max) : 0);
      setActive(step > 0 ? Math.round(track.scrollLeft / step) : 0);
    });
  }, [slideStep]);

  useEffect(() => {
    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Autoplay — pauses on hover/focus and under reduced motion.
  useEffect(() => {
    if (!playing || reducedMotion || comics.length < 2) return;
    const id = setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const { step, max } = slideStep();
      const atEnd = track.scrollLeft >= max - 4;
      const nextIndex = atEnd ? 0 : Math.round(track.scrollLeft / step) + 1;
      track.scrollTo({ left: nextIndex * step, behavior: 'smooth' });
    }, autoplayInterval);
    return () => clearInterval(id);
  }, [playing, reducedMotion, comics.length, autoplayInterval, slideStep]);

  if (comics.length === 0) return null;

  const atStart = active <= 0;
  const atEnd = active >= comics.length - 1;

  return (
    <div
      className="v2-carousel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Recent issues"
      onMouseEnter={() => setPlaying(false)}
      onMouseLeave={() => setPlaying(true)}
      onFocusCapture={() => setPlaying(false)}
      onBlurCapture={() => setPlaying(true)}
    >
      <div
        ref={trackRef}
        className="v2-carousel-track"
        tabIndex={0}
        onScroll={handleScroll}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            scrollToIndex(active + 1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            scrollToIndex(active - 1);
          }
        }}
      >
        {comics.map((comic, index) => (
          <Link
            key={comic.id ?? comic.slug}
            href={`/comics/${comic.slug}/read`}
            className="v2-carousel-slide"
            data-slide
            aria-label={`${comic.title}${comic.issueNumber != null ? `, issue ${comic.issueNumber}` : ''}`}
          >
            <div className="v2-carousel-cover">
              {comic.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={comic.coverImage}
                  alt={comic.title}
                  loading={index < 2 ? 'eager' : 'lazy'}
                />
              ) : (
                <span className="v2-cover-empty">Cover art</span>
              )}
            </div>
            <div className="v2-carousel-meta">
              <span className="v2-folio">№ {comic.issueNumber ?? '—'}</span>
              <span className="v2-carousel-title">{comic.title}</span>
            </div>
          </Link>
        ))}
      </div>

      <div className="v2-carousel-controls">
        <button
          type="button"
          className="v2-carousel-btn"
          onClick={() => scrollToIndex(active - 1)}
          disabled={atStart}
          aria-label="Previous issues"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <div className="v2-carousel-progress" aria-hidden="true">
          <span style={{ width: `${Math.max(6, progress * 100)}%` }} />
        </div>

        <button
          type="button"
          className="v2-carousel-btn"
          onClick={() => scrollToIndex(active + 1)}
          disabled={atEnd}
          aria-label="Next issues"
        >
          <ArrowRight className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="v2-carousel-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause autoplay' : 'Play autoplay'}
          aria-pressed={playing}
          disabled={reducedMotion || comics.length < 2}
        >
          {playing ? (
            <Pause className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Play className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>

        <span className="v2-carousel-count">
          <span className="v2-folio">{String(active + 1).padStart(2, '0')}</span>{' '}
          / {String(comics.length).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
