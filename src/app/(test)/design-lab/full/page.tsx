import type { Metadata } from 'next';
import { allFontVariables } from '~/components/design-lab/fonts';
import InkLanding from '~/components/design-lab/ink-landing';
import '~/components/design-lab/lab.css';
import '~/components/design-lab/landing.css';

export const metadata: Metadata = {
  title: 'Ink & Panel — Landing preview',
  robots: { index: false, follow: false },
};

export default function DesignLabFullLandingPage() {
  return (
    <div className={allFontVariables}>
      <InkLanding />
    </div>
  );
}
