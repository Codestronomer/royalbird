import Link from 'next/link';
import CoverImage from '~/components/comic/coverImage';
import { PLATE_OPENER } from '~/content/plates';
import HeroReveal from './hero-reveal';

/**
 * Home hero (direction.md §7.5, §8.1): the studio itself, not a single release.
 * Giant Ant-inspired: the identity line set large in the grotesk across the
 * page, then a feature row with the short studio copy and plain underlined
 * links on the left and the ensemble poster vivid on the right (contained, no
 * bleed, no caption). Below 900px the poster follows the headline, before the
 * copy. The poster is also plate 01 of the plates data, so the home page
 * leaves it out of the Plates row via `excludeSrc`: no artwork shows twice.
 */
export default function StudioHero() {
  return (
    <HeroReveal>
      <section className="rb-section rb-ground-paper rb-hero" aria-labelledby="hero-title">
        <div className="rb-wrap">
          <h1 id="hero-title" className="rb-hero__headline">
            <span className="rb-hero__identity">
              Royal Bird Studios is a comics and animation studio
              <span className="rb-hero__dot">.</span>
            </span>{' '}
            <span className="rb-hero__tagline">
              Art, characters and <span className="rb-hero__keep">hard-hitting</span> stories.
            </span>
          </h1>

          <div className="rb-hero__feature">
            <div className="rb-hero__copy">
              <p className="rb-hero__lead" data-rise={1}>
                We&apos;re based in Abuja, Nigeria, and launched in December 2025 as a team of
                three creatives. Our comics draw on African stories past and present, and on the
                world around us here in Nigeria.
              </p>
              <div className="rb-hero__actions" data-rise={2}>
                <Link href="/comics/breach" className="rb-link rb-hero__link">
                  Start with Breach No. 01
                </Link>
                <Link href="/about" className="rb-link rb-hero__link">
                  Meet the studio
                </Link>
              </div>
            </div>

            <div
              className="rb-hero__figure rb-scrub-parallax"
              data-motion-live=""
              style={{ '--rb-parallax-y': '40px' } as React.CSSProperties}
            >
              <div className="rb-hero__art">
                <CoverImage
                  src={PLATE_OPENER.url}
                  alt={PLATE_OPENER.alt}
                  fallbackTitle="Royal Bird Studios"
                  fill
                  sizes="(min-width: 900px) 760px, calc(100vw - 40px)"
                  priority
                  quality={80}
                  tone="dark"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </HeroReveal>
  );
}
