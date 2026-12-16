import Link from 'next/link';
import CoverImage from '~/components/comic/coverImage';
import { PLATE_OPENER } from '~/content/plates';
import HeroReveal from './hero-reveal';

/**
 * Home hero (direction.md §7.5, §8.1): the studio itself, not a single release.
 * Verso carries the studio's line and its two doors (the Studio page, the
 * catalogue); recto bleeds the ensemble poster off the right edge. Below 900px
 * the poster comes first (the spread's recto order). The poster is also plate
 * 01 of the plates data, so the home page leaves it out of the Plates row via
 * `excludeSrc`: no artwork shows twice on the page.
 */
export default function StudioHero() {
  return (
    <HeroReveal>
      <section className="rb-section rb-ground-paper rb-hero" aria-labelledby="hero-title">
        <div className="rb-page rb-spread rb-hero__spread">
          <div className="rb-spread__verso rb-hero__verso">
            <p className="rb-label rb-hero__kicker" data-rise={0}>
              The studio
            </p>

            <h1 id="hero-title" className="rb-hero__headline" data-rise={1}>
              Comics and animation from Abuja.
            </h1>

            <p className="rb-deck rb-hero__deck" data-rise={2}>
              Royal Bird Studios makes comics and animated films, inspired by African storytelling.
            </p>

            <div className="rb-hero__actions" data-rise={3}>
              <Link href="/about" className="rb-btn rb-btn--primary rb-hero__cta">
                About the studio
              </Link>
              <span className="rb-hero__links">
                <Link href="/comics" className="rb-link">
                  Read our comics
                </Link>
              </span>
            </div>

            <p className="rb-small rb-muted rb-hero__meta" data-rise={4}>
              Comics &amp; animation studio · Abuja, Nigeria
            </p>
          </div>

          <div
            className="rb-spread__recto rb-hero__recto rb-scrub-parallax"
            style={{ '--rb-parallax-y': '40px' } as React.CSSProperties}
          >
            <div className="rb-hero__art">
              <CoverImage
                src={PLATE_OPENER.url}
                alt={PLATE_OPENER.alt}
                fallbackTitle="Royal Bird Studios"
                fill
                sizes="(min-width: 900px) 52vw, calc(100vw - 40px)"
                priority
                quality={80}
                tone="dark"
              />
            </div>
          </div>
        </div>
      </section>
    </HeroReveal>
  );
}
