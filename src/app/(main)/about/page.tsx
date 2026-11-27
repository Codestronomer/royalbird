import Link from 'next/link'
import { ArrowRight, Phone, MapPin, Mail } from 'lucide-react'
import { SITE_CONTACT } from '~/lib/site'

const values = [
  {
    title: 'Bold creativity',
    description:
      'We embrace the unconventional. Every panel, every frame is a rebellion against the ordinary.',
  },
  {
    title: 'Visual revolution',
    description:
      'Merging ancestral patterns with cyberpunk aesthetics — creating visual languages never seen before.',
  },
  {
    title: 'Community magic',
    description:
      'Our stories are born from collective dreams. Every reader becomes part of our creative constellation.',
  },
  {
    title: 'Ancestry',
    description:
      "Honoring the past while building tomorrow. We're the bridge between ancient wisdom and future visions.",
  },
]

export default function AboutPage() {
  return (
    <main id="main-content">
      {/* Hero */}
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">About the studio</p>
          <h1 className="lab-display v2-h2" style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)' }}>
            Our story
          </h1>
          <p className="v2-lede">
            We&apos;re an animation and comic studio inspired by African storytelling. We craft
            universes that breathe, characters that feel, and stories that ignite the soul.
          </p>
          <div className="lab-cta-row" style={{ marginTop: '1.75rem' }}>
            <Link href="/comics" className="lab-btn lab-btn-accent">
              Explore our worlds <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </header>

      {/* Manifesto */}
      <section className="v2-section" style={{ paddingTop: '2.5rem' }}>
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">Our manifesto</h2>
          </div>
          <div className="ink-grid-2">
            <div className="ink-panel">
              <span className="ink-panel-mark" aria-hidden="true">
                👁️
              </span>
              <h3>Vision</h3>
              <p>
                To use the raw power of storytelling to enlighten, inspire, and connect souls across
                generations through shared experiences of pure wonder.
              </p>
            </div>
            <div className="ink-panel">
              <span className="ink-panel-mark" aria-hidden="true">
                🎯
              </span>
              <h3>Mission</h3>
              <p>
                We forge captivating comic volumes and animated films that resonate with every
                generation, sparking curiosity and expanding the boundaries of imagination.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Creed */}
      <section className="v2-section">
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">Our creed</h2>
            <p className="lab-mono">The principles behind every frame</p>
          </div>
          <div className="ink-value-list">
            {values.map((value, index) => (
              <div key={value.title} className="ink-value">
                <span className="ink-value-num">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="ink-contact" id="contact">
        <div className="lab-shell">
          <h2>Contact the studio</h2>
          <p>We read everything.</p>

          <div className="ink-contact-grid">
            <div>
              <div className="ink-contact-item">
                <Phone size={20} />
                <div>
                  <h3>Call the studio</h3>
                  <p>
                    <a href={SITE_CONTACT.phoneHref}>{SITE_CONTACT.phoneDisplay}</a>
                  </p>
                </div>
              </div>
              <div className="ink-contact-item">
                <MapPin size={20} />
                <div>
                  <h3>Visit the studio</h3>
                  <p>
                    {SITE_CONTACT.addressLines.map((line, index) => (
                      <span key={line}>
                        {line}
                        {index < SITE_CONTACT.addressLines.length - 1 && <br />}
                      </span>
                    ))}
                  </p>
                </div>
              </div>
              <div className="ink-contact-item">
                <Mail size={20} />
                <div>
                  <h3>Email</h3>
                  <p>
                    <a href={`mailto:${SITE_CONTACT.email}`}>{SITE_CONTACT.email}</a>
                  </p>
                </div>
              </div>
            </div>

            <div className="ink-contact-form">
              <p>For licensing, press, collaborations or a hello, write to us.</p>
              <div>
                <a href={`mailto:${SITE_CONTACT.email}`} className="lab-btn lab-btn-accent">
                  Email the studio
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
