import type { Metadata } from 'next';
import CoverImage from '~/components/comic/coverImage';
import Dispatch from '~/components/rb/dispatch';
import Statement from '~/components/rb/statement';
import { PLATE_OPENER } from '~/content/plates';
import { SITE_CONTACT } from '~/lib/site';

export const metadata: Metadata = {
  title: 'Studio',
  description:
    'Royal Bird Studios is a comics and animation studio in Abuja, Nigeria, inspired by African storytelling.',
};

/** The stages of a comics page, in order (§8.7.3). One plain definition each. */
const PAGE_STAGES = [
  { name: 'Script', text: 'The story broken into pages and panels.' },
  { name: 'Thumbnails', text: 'Small rough sketches that plan the layout and pacing of each page.' },
  { name: 'Pencils', text: 'The finished drawing of each panel, before ink.' },
  { name: 'Inks', text: 'The line art, drawn over the pencils in black ink.' },
  { name: 'Colours', text: 'Flat colour, shadow and light added to the inked pages.' },
  { name: 'Letters', text: 'The dialogue, captions and sound effects placed on the page.' },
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
              <span className="rb-small">The studio’s cast.</span>
            </figcaption>
          </div>
        </figure>
      </section>

      {/* 2. The studio — Paper. */}
      <section className="rb-section rb-ground-paper rb-studio-about" aria-labelledby="studio-title">
        <div className="rb-wrap">
          <p className="rb-label">About</p>
          <h1 id="studio-title" className="rb-display-l rb-studio-about__title">
            The studio
          </h1>
          <p className="rb-deck rb-studio-about__deck">
            Royal Bird Studios is a comics and animation studio in Abuja, Nigeria, inspired by
            African storytelling.
          </p>
          <p className="rb-body-l rb-studio-about__body">We make comics and animated films.</p>
          {/* TODO(owner): founders, year founded, longer about copy and team portraits (§8.7.2, §9). */}
        </div>
      </section>

      {/* 3. How a page is made — Paper. */}
      <section className="rb-section rb-ground-paper rb-studio-process" aria-labelledby="process-title">
        <div className="rb-wrap">
          <hr className="rb-oxford" />
          <h2 id="process-title" className="rb-heading rb-studio-process__title" data-reveal="">
            How a page is made
          </h2>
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
        Myths, cities and futures from across the continent.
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
                The comics, artwork and characters on this site belong to Royal Bird Studios.
              </p>
              <p className="rb-deck">For licensing, press, collaborations or a hello, write to us.</p>
              <p className="rb-small rb-muted">
                The same inbox handles press kit requests and submissions.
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
                Email the studio
              </a>
            </div>
          </div>
        </div>
      </section>

      <Dispatch />
    </main>
  );
}
