// app/terms/page.tsx

const lastUpdated = 'December 8, 2025'

const sections = [
  {
    title: 'Acceptance of Terms',
    content:
      "By accessing and using Royal Bird Studios' website, services, and content, you agree to be bound by these Terms of Service. If you disagree with any part of these terms, you may not access our services.",
  },
  {
    title: 'Content Ownership',
    content:
      'All original comics, animations, artwork, characters, stories, and intellectual property displayed on this site are the exclusive property of Royal Bird Studios unless otherwise stated. Content may not be reproduced, distributed, or used commercially without explicit written permission.',
  },
  {
    title: 'User Conduct',
    content:
      'Users agree not to use our services for any unlawful purpose or to solicit others to perform unlawful acts. You must not harass, abuse, insult, harm, defame, or discriminate based on gender, sexual orientation, religion, ethnicity, race, age, or disability.',
  },
  {
    title: 'Copyright & DMCA',
    content:
      'Royal Bird Studios respects intellectual property rights. If you believe your work has been copied in a way that constitutes copyright infringement, please contact us with detailed information. We will promptly investigate claims of copyright infringement.',
  },
  {
    title: 'Limitation of Liability',
    content:
      'Royal Bird Studios shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your access to or use of our services. Our total liability shall not exceed the amount paid by you, if any, for accessing our services.',
  },
  {
    title: 'Governing Law',
    content:
      'These Terms shall be governed by the laws of Nigeria. Any disputes shall be resolved through arbitration in Abuja, Nigeria, in accordance with Nigerian arbitration laws.',
  },
]

const additionalTerms = [
  {
    title: 'Account Termination',
    description:
      'We reserve the right to terminate or suspend your account for any violation of these Terms.',
  },
  {
    title: 'Service Modifications',
    description: 'We may modify or discontinue our services at any time without notice.',
  },
  {
    title: 'Third-Party Links',
    description:
      'Our service may contain links to third-party websites not controlled by Royal Bird Studios.',
  },
  {
    title: 'Age Requirement',
    description: 'Our services are intended for users who are at least 13 years of age.',
  },
]

export default function TermsPage() {
  return (
    <main id="main-content">
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">Legal</p>
          <h1 className="lab-display v2-h2" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)' }}>
            Terms of Service
          </h1>
          <p className="v2-lede">
            Please read these terms carefully before using Royal Bird Studios&apos; website, comics,
            or services.
          </p>
          <div style={{ marginTop: '1.5rem' }}>
            <span className="ink-tag">Last updated · {lastUpdated}</span>
          </div>
        </div>
      </header>

      {/* Intro */}
      <section className="v2-section" style={{ paddingTop: '2.5rem' }}>
        <div className="lab-shell">
          <article className="ink-prose">
            <p>
              Welcome to Royal Bird Studios. These Terms of Service (&quot;Terms&quot;) govern your
              access to and use of our website, comics, animations, and related services. By
              accessing or using our services, you agree to be bound by these Terms.
            </p>
          </article>
        </div>
      </section>

      {/* Sections */}
      <section className="v2-section" style={{ paddingTop: 0 }}>
        <div className="lab-shell">
          <div className="ink-value-list">
            {sections.map((section, index) => (
              <div key={section.title} className="ink-value">
                <span className="ink-value-num">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{section.title}</h3>
                  <p>{section.content}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Additional terms */}
      <section className="v2-section">
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">Additional terms</h2>
          </div>
          <div className="ink-grid-2">
            {additionalTerms.map((term) => (
              <div key={term.title} className="ink-panel">
                <h3 style={{ fontSize: '1.3rem' }}>{term.title}</h3>
                <p>{term.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="ink-contact">
        <div className="lab-shell">
          <h2>Questions about our terms?</h2>
          <p>If you have any questions about these Terms of Service, please contact us.</p>
          <div style={{ marginTop: '1.5rem' }}>
            <a href="mailto:legal@royalbirdstudios.com" className="lab-btn lab-btn-accent">
              legal@royalbirdstudios.com
            </a>
          </div>
        </div>
      </section>
    </main>
  )
}
