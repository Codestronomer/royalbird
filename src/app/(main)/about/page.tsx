import Link from 'next/link'
import { ArrowRight, Phone, MapPin, Mail } from 'lucide-react'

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

const studioStats = [
  { number: '120', label: 'Pages of pure magic' },
  { number: '15', label: 'Characters breathing life' },
  { number: '3', label: 'Worlds to explore' },
  { number: '∞', label: 'Stories yet untold' },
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

      {/* Stats */}
      <section className="v2-section" style={{ paddingTop: '2.5rem' }}>
        <div className="lab-shell">
          <div className="ink-stat-row">
            {studioStats.map((stat) => (
              <div key={stat.label} className="ink-stat">
                <p className="ink-stat-value">{stat.number}</p>
                <p className="ink-stat-label">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="v2-section">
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
          <h2>Let&apos;s create</h2>
          <p>Ready to birth new worlds together? Let&apos;s make magic happen.</p>

          <div className="ink-contact-grid">
            <div>
              <div className="ink-contact-item">
                <Phone size={20} />
                <div>
                  <h3>Call the studio</h3>
                  <p>0703 821 3288</p>
                </div>
              </div>
              <div className="ink-contact-item">
                <MapPin size={20} />
                <div>
                  <h3>Visit our sanctuary</h3>
                  <p>
                    21 Joseph Waku Street
                    <br />
                    3rd Avenue, Gwarinpa
                    <br />
                    Abuja, Nigeria
                  </p>
                </div>
              </div>
              <div className="ink-contact-item">
                <Mail size={20} />
                <div>
                  <h3>Send a message</h3>
                  <p>hello@royalbirdstudios.com</p>
                </div>
              </div>
            </div>

            <form className="ink-contact-form">
              <input type="text" placeholder="Your full name" aria-label="Your full name" />
              <input type="email" placeholder="Your email address" aria-label="Your email address" />
              <textarea placeholder="Tell us about your vision…" rows={4} aria-label="Your message" />
              <button type="button" className="lab-btn lab-btn-accent">
                Send a message
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  )
}
