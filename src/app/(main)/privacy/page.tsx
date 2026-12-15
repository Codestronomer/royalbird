import type { Metadata } from 'next';
import LegalHeader from '~/components/rb/editorial/legal-header';
import { SITE_CONTACT } from '~/lib/site';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How we collect, use, and protect your personal information at Royal Bird Studios.',
};

const lastUpdated = '2025-12-08';

const dataTypes = [
  { type: 'Contact information', description: 'Email addresses and names when you contact us' },
  { type: 'Usage data', description: 'Pages visited, time spent, click patterns' },
  { type: 'Device information', description: 'Browser type, IP address, operating system' },
  { type: 'Cookies data', description: 'Session cookies, preference cookies, security cookies' },
];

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
];

const cookies = [
  { title: 'Essential', description: 'Required for site functionality.' },
  { title: 'Performance', description: 'Helps improve user experience.' },
  { title: 'Analytics', description: 'Understanding user behaviour.' },
];

/** Privacy Policy (§8.8): one prose column, h2 sections, no panels or grids. */
export default function PrivacyPage() {
  return (
    <main className="rb-ground-paper rb-legal">
      <div className="rb-wrap rb-legal__wrap">
        <LegalHeader
          title="Privacy Policy"
          intro="How we collect, use, and protect your personal information at Royal Bird Studios."
          lastUpdated={lastUpdated}
        />

        <article className="rb-prose rb-legal__prose">
          <h2>Our privacy principles</h2>
          {principles.map((principle) => (
            <section key={principle.title} className="rb-legal__item">
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </section>
          ))}

          <h2>Data we collect</h2>
          {dataTypes.map((data) => (
            <section key={data.type} className="rb-legal__item">
              <h3>{data.type}</h3>
              <p>{data.description}</p>
            </section>
          ))}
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

          {/* The footer links to /privacy#cookies; keep this id. */}
          <h2 id="cookies">Cookies policy</h2>
          <p>
            We use cookies and similar tracking technologies to track activity on our service and
            hold certain information. Cookies are files with a small amount of data that may include
            an anonymous unique identifier.
          </p>
          {cookies.map((cookie) => (
            <section key={cookie.title} className="rb-legal__item">
              <h3>{cookie.title}</h3>
              <p>{cookie.description}</p>
            </section>
          ))}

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

          <h2>Contact us</h2>
          <p>
            If you have any questions about this Privacy Policy, please contact our Data Protection
            Officer.
          </p>
          <p>
            Email{' '}
            <a href={`mailto:${SITE_CONTACT.email}`}>{SITE_CONTACT.email}</a>.
          </p>
          <p>{SITE_CONTACT.addressLines.join(', ')}.</p>
          <p>
            We may update our Privacy Policy from time to time. We will notify you of any changes
            by posting the new Privacy Policy on this page and updating the &quot;last updated&quot;
            date.
          </p>
        </article>
      </div>
    </main>
  );
}
