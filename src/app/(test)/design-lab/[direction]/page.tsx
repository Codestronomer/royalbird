import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { allFontVariables } from '~/components/design-lab/fonts';
import { DIRECTIONS, isLabDirection } from '~/components/design-lab/lab-data';
import DesignLabDirection from '~/components/design-lab/direction-client';
import '~/components/design-lab/lab.css';

export const metadata: Metadata = {
  title: 'Design Lab',
  robots: { index: false, follow: false },
};

export default async function DesignLabDirectionPage({
  params,
}: {
  params: Promise<{ direction: string }>;
}) {
  const { direction } = await params;

  if (!isLabDirection(direction)) {
    notFound();
  }

  return (
    <div className={allFontVariables}>
      <DesignLabDirection direction={direction} meta={DIRECTIONS[direction]} />
    </div>
  );
}
