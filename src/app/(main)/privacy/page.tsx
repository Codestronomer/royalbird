// app/privacy/page.tsx

const lastUpdated = 'December 8, 2025'

const dataTypes = [
  { type: 'Contact information', description: 'Email addresses and names when you contact us' },
  { type: 'Usage data', description: 'Pages visited, time spent, click patterns' },
  { type: 'Device information', description: 'Browser type, IP address, operating system' },
  { type: 'Cookies data', description: 'Session cookies, preference cookies, security cookies' },
]

const principles = [
  {
    title: 'Transparency',
    description: 'We clearly explain what data we collect and why.',
  },
  {
    title: 'Minimal collection',
    description: 'We only collect data necessary for our services.',
  },
  {
    title: 'Security first',
    description: 'Your data is protected with industry-standard security.',
  },
  {
    title: 'Your control',
    description: 'You have rights to access, modify, or delete your data.',
  },
]

export default function PrivacyPage() {
  return (
    <main id="main-content">
      <header className="ink-page-hero">
        <div className="lab-shell">
          <p className="v2-kicker">Legal</p>
          <h1 className="lab-display v2-h2" style={{ fontSize: 'clamp(2.2rem, 5vw, 3.5rem)' }}>
            Privacy Policy
          </h1>
          <p className="v2-lede">
            How we collect, use, and protect your personal information at Royal Bird Studios.
          </p>
          <div style={{ marginTop: '1.5rem' }}>
            <span className="ink-tag">Last updated · {lastUpdated}</span>
          </div>
        </div>
      </header>

      {/* Principles */}
      <section className="v2-section" style={{ paddingTop: '2.5rem' }}>
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">Our privacy principles</h2>
          </div>
          <div className="ink-grid-2">
            {principles.map((principle, index) => (
              <div key={principle.title} className="ink-panel">
                <span className="ink-value-num">{String(index + 1).padStart(2, '0')}</span>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Data we collect */}
      <section className="v2-section">
        <div className="lab-shell">
          <div className="v2-section-head">
            <h2 className="lab-display v2-h2">Data we collect</h2>
          </div>
          <div className="ink-grid-2">
            {dataTypes.map((data) => (
              <div key={data.type} className="ink-panel">
                <h3 style={{ fontSize: '1.4rem' }}>{data.type}</h3>
                <p>{data.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Detail */}
      <section className="v2-section">
        <div className="lab-shell">
          <article className="ink-prose">
            <p>
              We collect this data to improve your experience, provide better services, and
              communicate with you about updates, new releases, and important announcements. We never
              sell your personal data to third parties.
            </p>

            <h2>How we use your data</h2>
            <ul>
              <li>To provide and maintain our services</li>
              <li>To notify you about changes to our services</li>
              <li>To provide customer support</li>
              <li>To gather analysis for service improvement</li>
              <li>To monitor service usage</li>
              <li>To detect, prevent, and address technical issues</li>
            </ul>

            <h2 id="cookies">Cookies policy</h2>
            <p>
              We use cookies and similar tracking technologies to track activity on our service and
              hold certain information. Cookies are files with a small amount of data that may
              include an anonymous unique identifier.
            </p>
            <div className="ink-grid-2" style={{ margin: '1.5rem 0' }}>
              <div className="ink-panel">
                <h3 style={{ fontSize: '1.3rem' }}>Essential</h3>
                <p>Required for site functionality.</p>
              </div>
              <div className="ink-panel">
                <h3 style={{ fontSize: '1.3rem' }}>Performance</h3>
                <p>Helps improve user experience.</p>
              </div>
              <div className="ink-panel">
                <h3 style={{ fontSize: '1.3rem' }}>Analytics</h3>
                <p>Understanding user behaviour.</p>
              </div>
            </div>

            <h2>Your data protection rights</h2>
            <ul>
              <li>
                <strong>Right to access</strong> — request copies of your personal data.
              </li>
              <li>
                <strong>Right to rectification</strong> — request correction of inaccurate data.
              </li>
              <li>
                <strong>Right to erasure</strong> — request deletion of your personal data.
              </li>
              <li>
                <strong>Right to object</strong> — object to our processing of your data.
              </li>
            </ul>
          </article>
        </div>
      </section>

      {/* Contact */}
      <section className="ink-contact">
        <div className="lab-shell">
          <h2>Contact us</h2>
          <p>
            If you have any questions about this Privacy Policy, please contact our Data Protection
            Officer.
          </p>
          <div className="ink-contact-grid">
            <div>
              <div className="ink-contact-item">
                <div>
                  <h3>Email</h3>
                  <p>
                    <a href="mailto:privacy@royalbirdstudios.com">privacy@royalbirdstudios.com</a>
                  </p>
                </div>
              </div>
              <div className="ink-contact-item">
                <div>
                  <h3>Address</h3>
                  <p>Loku Womu Street, 8th Avenue, Ibile, Abuja, Nigeria</p>
                </div>
              </div>
            </div>
            <div>
              <p>
                We may update our Privacy Policy from time to time. We will notify you of any changes
                by posting the new Privacy Policy on this page and updating the &quot;last updated&quot;
                date.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
