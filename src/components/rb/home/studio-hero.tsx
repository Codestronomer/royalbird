import Link from 'next/link';
import CoverImage from '~/components/comic/coverImage';
import { PLATE_OPENER } from '~/content/plates';
import HeroReveal from './hero-reveal';

/**
 * Home hero (direction.md §7.5, §8.1): the studio itself, not a single release.
 * No kicker. A display line and a lead that names the works sit on the verso;
 * the ensemble poster sits contained on the recto as a captioned plate (no
 * bleed). Below 900px the poster and caption come first (the spread's recto
 * order). The poster is also plate 01 of the plates data, so the home page
 * leaves it out of the Plates row via `excludeSrc`: no artwork shows twice.
 */
export default function StudioHero() {
  return (
    <HeroReveal>
      <section className="rb-section rb-ground-paper rb-hero" aria-labelledby="hero-title">
        <div className="rb-page rb-spread rb-hero__spread">
          <div className="rb-spread__verso rb-hero__verso">
            <h1 id="hero-title" className="rb-hero__headline" data-rise={0}>
              Comics, animation and the occasional body swap.
            </h1>

            <p className="rb-hero__lead" data-rise={1}>
              Royal Bird Studios is a comics and animation studio in Abuja, Nigeria. Two series
              are out: <strong>Breach</strong>, a science-fiction thriller about a thief named Onari
              with a general already on her trail; and <strong>Swapped</strong>, a comedy about a
              charismatic lawyer and a lobbyist who swap bodies at a Lagos festival.
            </p>

            <div className="rb-hero__actions" data-rise={2}>
              <Link href="/comics/breach" className="rb-btn rb-btn--primary rb-hero__cta">
                Start with Breach No. 01
              </Link>
              <span className="rb-hero__links">
                <Link href="/about" className="rb-link">
                  The studio
                </Link>
              </span>
            </div>
          </div>

          <div className="rb-spread__recto rb-hero__recto">
            <figure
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
              <figcaption className="rb-hero__caption">
                <span className="rb-label">The studio poster</span>
                <span className="rb-small">The Royal Bird Studios cast.</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </HeroReveal>
  );
}
