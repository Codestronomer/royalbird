'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';
import CoverImage from '~/components/comic/coverImage';
import type { ArtSlide } from './featured-art';

interface ArtSlideshowProps {
  slides: ArtSlide[];
  interval?: number;
}

/**
 * Large-format art slideshow (Direction A).
 * Artwork renders true — no tint, blend or overlay on the image; the caption
 * sits in a solid bar beneath the frame. Only the current slide and its two
 * neighbours are mounted at once, so at most three images load per view.
 */
export default function ArtSlideshow({ slides, interval = 6000 }: ArtSlideshowProps) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const go = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (!playing || reducedMotion || count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(id);
  }, [playing, reducedMotion, count, interval]);

  // Mount only the current slide and its neighbours (bounded network + DOM).
  const visible = useMemo(() => {
    if (count <= 1) return [0];
    return Array.from(
      new Set([(index - 1 + count) % count, index, (index + 1) % count])
    ).sort((a, b) => a - b);
  }, [index, count]);

  if (count === 0) return null;

  const current = slides[index];

  return (
    <div
      className="v2-show"
      role="group"
      aria-roledescription="carousel"
      aria-label="Featured comic art"
      onMouseEnter={() => setPlaying(false)}
      onMouseLeave={() => setPlaying(true)}
      onFocusCapture={() => setPlaying(false)}
      onBlurCapture={() => setPlaying(true)}
    >
      <div
        className="v2-show-frame"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            go(index + 1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            go(index - 1);
          }
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          dragStart.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const start = dragStart.current;
          dragStart.current = null;
          if (!start) return;
          const dx = e.clientX - start.x;
          const dy = e.clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
            if (dx < 0) go(index + 1);
            else go(index - 1);
          }
        }}
        onPointerCancel={() => {
          dragStart.current = null;
        }}
      >
        {visible.map((i) => {
          const slide = slides[i];
          if (!slide) return null;
          return (
            <div
              key={slide.id}
              className={`v2-show-slide${i === index ? ' is-active' : ''}`}
              aria-hidden={i !== index}
            >
              <CoverImage
                src={slide.url}
                alt={slide.title}
                fallbackTitle={slide.title}
                tone="dark"
                fill
                sizes="(max-width: 560px) 100vw, (max-width: 900px) 100vw, 1100px"
                quality={80}
                loading={i === index ? 'eager' : 'lazy'}
              />
            </div>
          );
        })}

        {count > 1 && (
          <>
            <button
              type="button"
              className="v2-show-nav is-prev"
              onClick={() => go(index - 1)}
              aria-label="Previous artwork"
            >
              <ArrowLeft className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="v2-show-nav is-next"
              onClick={() => go(index + 1)}
              aria-label="Next artwork"
            >
              <ArrowRight className="w-6 h-6" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      <div className="v2-show-caption">
        <div className="v2-show-caption-text">
          <span className="v2-folio">
            {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
          <h3 className="v2-show-title">{current?.title}</h3>
        </div>

        <div className="v2-show-controls">
          <button
            type="button"
            className="v2-carousel-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
            aria-pressed={playing}
            disabled={reducedMotion || count < 2}
          >
            {playing ? (
              <Pause className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {count > 1 && (
        <div className="v2-show-progress" aria-hidden="true">
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              tabIndex={-1}
              className={i === index ? 'is-active' : ''}
              onClick={() => go(i)}
              aria-label={`Go to artwork ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
