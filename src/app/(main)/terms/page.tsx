import type { Metadata } from 'next';
import LegalHeader from '~/components/rb/editorial/legal-header';
import { SITE_CONTACT } from '~/lib/site';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    "Please read these terms carefully before using Royal Bird Studios' website, comics, or services.",
};

const lastUpdated = '2025-12-08';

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
];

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
];

/** Terms of Service (§8.8): one prose column, h2 sections, no panels or grids. */
export default function TermsPage() {
  return (
    <main className="rb-ground-paper rb-legal">
      <div className="rb-wrap rb-legal__wrap">
        <LegalHeader
          title="Terms of Service"
          intro="Please read these terms carefully before using Royal Bird Studios' website, comics, or services."
          lastUpdated={lastUpdated}
        />

        <article className="rb-prose rb-legal__prose">
          <p>
            Welcome to Royal Bird Studios. These Terms of Service (&quot;Terms&quot;) govern your
            access to and use of our website, comics, animations, and related services. By accessing
            or using our services, you agree to be bound by these Terms.
          </p>

          {sections.map((section) => (
            <section key={section.title} className="rb-legal__item">
              <h2>{section.title}</h2>
              <p>{section.content}</p>
            </section>
          ))}

          <h2>Additional terms</h2>
          {additionalTerms.map((term) => (
            <section key={term.title} className="rb-legal__item">
              <h3>{term.title}</h3>
              <p>{term.description}</p>
            </section>
          ))}

          <section className="rb-legal__item">
            <h2>Questions about our terms?</h2>
            <p>If you have any questions about these Terms of Service, please contact us.</p>
            <p>
              Email <a href={`mailto:${SITE_CONTACT.email}`}>{SITE_CONTACT.email}</a>.
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
