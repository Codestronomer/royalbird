import type { Metadata } from 'next';
import Link from 'next/link';
import CoverImage from '~/components/comic/coverImage';
import Dispatch from '~/components/rb/dispatch';
import Statement from '~/components/rb/statement';
import { PLATE_OPENER } from '~/content/plates';
import { SITE_CONTACT } from '~/lib/site';

export const metadata: Metadata = {
  title: 'Studio',
  description:
    'Royal Bird Studios is a comics and animation studio in Abuja, Nigeria. Home of the comics Breach and Swapped.',
};

/** The stages of a comics page, in order (§8.7.3). One punchy line each, no first person. */
const PAGE_STAGES = [
  { name: 'Script', text: 'The story breaks into pages, then into panels. Every beat has to earn its space.' },
  { name: 'Thumbnails', text: 'Rough, loose sketches that work out the layout and the pace before anything is final.' },
  { name: 'Pencils', text: 'The drawing: figures, faces, angles, action. All of it down before a single line is inked.' },
  { name: 'Inks', text: 'Black line over the pencils. Edges sharpen and the page commits.' },
  { name: 'Colours', text: 'Flat colour, shadow and light. The page finds its mood.' },
  { name: 'Letters', text: 'Balloons, captions and sound effects go in. The last pass, and the one that sets the reading pace.' },
] as const;

/**
 * Studio (§8.7). Only sections with real content today:
 * Night opener → Paper ("The studio") → Paper ("How a page is made") →
 * Royal statement → Paper ("Work with us" + contact) → The Dispatch.
 * Night and Royal are never adjacent; Paper always sits between them (§6.3).
 * Motion (plan 004): the opener image lags on exit inside space reserved before its caption,
 * and the steps reveal in pipeline order with their hairlines drawing.
 */
export default function AboutPage() {
  return (
    <main className="rb-studio">
      {/* 1. Opener — Night: the ensemble poster, full-bleed 16:9, captioned below. */}
      <section className="rb-ground-night rb-studio-opener" aria-label="Royal Bird Studios">
        <figure
          className="rb-studio-opener__figure"
          style={{ '--rb-parallax-y': '32px' } as React.CSSProperties}
        >
          <div className="rb-scrub-parallax" data-motion-live="">
            <div className="rb-studio-opener__frame">
              <CoverImage
                src={PLATE_OPENER.url}
                alt={PLATE_OPENER.alt}
                fallbackTitle="Royal Bird Studios"
                fill
                sizes="100vw"
                priority
                quality={80}
                tone="dark"
              />
            </div>
          </div>
          <div className="rb-wrap">
            <figcaption className="rb-studio-opener__caption">
              <span className="rb-label">{PLATE_OPENER.series}</span>
              <span className="rb-small">Our cast.</span>
            </figcaption>
          </div>
        </figure>
      </section>

      {/* 2. The studio — Paper. */}
      <section className="rb-section rb-ground-paper rb-studio-about" aria-labelledby="studio-title">
        <div className="rb-wrap">
          <p className="rb-label" data-reveal="fade">The studio</p>
          <h1 id="studio-title" className="rb-display-l rb-studio-about__title" data-reveal>
            Comics and animation, built in Abuja.
          </h1>
          {/* The deck and the story start at 60% of the title's 560ms reveal (336ms),
              so the section arrives as one motion instead of two disconnected ones. */}
          <div className="rb-studio-about__grid">
            <p className="rb-deck rb-studio-about__deck" data-reveal style={{ '--rb-delay': '336ms' } as React.CSSProperties}>
              We&apos;re a comics and animation studio in Abuja, Nigeria. We launched in December
              2025 as a team of three creatives and publish two ongoing series, Breach and Swapped.
            </p>
            <div className="rb-studio-about__body" data-reveal-stagger data-reveal-size="s" data-reveal-base="336">
              <p>
                <strong>Breach</strong> is science fiction from a future Nigeria. Onari and Yubanna,
                two thieves, set their sights on the Regime and its High Rise City in Abuja. A
                general is already on their trail.
              </p>
              <p>
                <strong>Swapped</strong> is a comedy with its feet in Lagos. A lawyer and a lobbyist
                buy bracelets at a festival, swap bodies, and have to agree on how to swap back. An
                arranged marriage and a corporate power play close in from Abuja.
              </p>
              <p>We started with comics; animated work is planned.</p>
              <p>
                We draw on historical and contemporary African stories and characters, and on the
                world around us here in Nigeria. Our comics are made to read fast and land hard.
              </p>
              <div className="rb-studio-about__links">
                <Link href="/comics/breach" className="rb-link">
                  Read Breach
                </Link>
                <Link href="/comics/swapped" className="rb-link">
                  Read Swapped
                </Link>
              </div>
            </div>
          </div>
          {/* TODO(owner): the three founders' names, roles and portraits (§8.7.2, §8.7.5, §9). */}
        </div>
      </section>

      {/* 3. How a page is made — Paper. */}
      <section className="rb-section rb-ground-paper rb-studio-process" aria-labelledby="process-title">
        <div className="rb-wrap">
          <hr className="rb-oxford" />
          <h2 id="process-title" className="rb-heading rb-studio-process__title" data-reveal="">
            How a page is made
          </h2>
          <p className="rb-deck rb-studio-process__deck" data-reveal>
            Six passes take a story from script to finished page.
          </p>
          {/* TODO(owner): replace each step with a real work-in-progress image — none are available yet (§8.7.3). */}
          <ol className="rb-steps" data-reveal-stagger="">
            {PAGE_STAGES.map((stage, index) => (
              <li key={stage.name} className="rb-step">
                <span className="rb-label rb-numeral rb-num rb-step__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="rb-title rb-step__name">{stage.name}</h3>
                <p className="rb-small rb-muted rb-step__text">{stage.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TODO(owner): animation projects (§8.7.4) — Night section, omitted until there is at least one public piece. */}
      {/* TODO(owner): people — names, roles and 4:5 portraits (§8.7.5) — omitted until the team content exists. */}

      {/* 6. Statement — Royal. */}
      <Statement attribution="Royal Bird Studios">
        We publish two series: a future Nigeria, and a Lagos body swap.
      </Statement>

      {/* 7. Work with us — Paper. */}
      <section className="rb-section rb-ground-paper rb-studio-work" aria-labelledby="work-title">
        <div id="work-with-us" className="rb-wrap">
          <hr className="rb-oxford" data-reveal="rule" />
          <div className="rb-studio-work__grid" data-reveal-stagger="">
            <div className="rb-studio-work__copy">
              <h2 id="work-title" className="rb-heading">
                Work with us
              </h2>
              <p className="rb-body-l">
                Every comic, character and page of artwork on this site is ours.
              </p>
              <p className="rb-deck">Licensing, press, a collaboration or a hello: write to us.</p>
              <p className="rb-small rb-muted">
                We take press kit requests and submissions in the same inbox.
              </p>
            </div>

            <div id="contact" className="rb-studio-contact">
              <dl className="rb-studio-contact__list">
                <div className="rb-studio-contact__item">
                  <dt className="rb-label">Email</dt>
                  <dd>
                    <a href={`mailto:${SITE_CONTACT.email}`} className="rb-link rb-link--plain">
                      {SITE_CONTACT.email}
                    </a>
                  </dd>
                </div>
                <div className="rb-studio-contact__item">
                  <dt className="rb-label">Phone</dt>
                  <dd>
                    <a href={SITE_CONTACT.phoneHref} className="rb-link rb-link--plain rb-num">
                      {SITE_CONTACT.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div className="rb-studio-contact__item">
                  <dt className="rb-label">Address</dt>
                  <dd>
                    {SITE_CONTACT.addressLines.map((line) => (
                      <span key={line} className="rb-studio-contact__line">
                        {line}
                      </span>
                    ))}
                  </dd>
                </div>
              </dl>
              <a href={`mailto:${SITE_CONTACT.email}`} className="rb-btn rb-btn--primary">
                Email us
              </a>
            </div>
          </div>
        </div>
      </section>

      <Dispatch />
    </main>
  );
}
