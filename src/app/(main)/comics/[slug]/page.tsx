import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Dispatch from '~/components/rb/dispatch';
import AlsoFrom from '~/components/rb/comics/also-from';
import FirstPages from '~/components/rb/comics/first-pages';
import InThisSeries from '~/components/rb/comics/in-this-series';
import IssueSpread from '~/components/rb/comics/issue-spread';
import { findIssue, getCatalogue } from '~/lib/catalogue';
import { joinMeta } from '~/lib/editorial';

export const revalidate = 60;

interface IssuePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: IssuePageProps): Promise<Metadata> {
  const { slug } = await params;
  const found = findIssue(await getCatalogue(), slug);
  if (!found) return { title: 'Issue not found' };

  const { issue, series } = found;
  const coverAlt = `Cover of ${issue.title}`;
  return {
    title: issue.title,
    description: series.logline,
    openGraph: {
      title: issue.title,
      description: series.logline,
      images: issue.coverImage ? [{ url: issue.coverImage, alt: coverAlt }] : undefined,
    },
    alternates: { canonical: `/comics/${issue.slug}` },
  };
}

/** An issue page (§8.3): running head, the issue spread, then first pages, the series and other series. */
export default async function IssuePage({ params }: IssuePageProps) {
  const { slug } = await params;
  const catalogue = await getCatalogue();
  const found = findIssue(catalogue, slug);
  if (!found) notFound();

  const { issue, series } = found;
  const otherSeries = catalogue.series.filter((item) => item.slug !== series.slug);
  const runningHead = joinMeta(['Royal Bird', series.title, issue.catalogueLabel]);

  return (
    <main className="rb-issue">
      <div className="rb-issue-runhead">
        <div className="rb-wrap">
          <p className="rb-label rb-num rb-issue-runhead__text">{runningHead}</p>
        </div>
      </div>

      <IssueSpread issue={issue} series={series} />

      <div className="rb-issue-more">
        <div className="rb-wrap">
          <hr className="rb-oxford" data-reveal="rule" />
        </div>
        <div className="rb-wrap rb-issue-more__stack">
          <FirstPages slug={issue.slug} title={issue.title} />
          <InThisSeries issues={series.issues} currentSlug={issue.slug} />
          <AlsoFrom series={otherSeries} />
        </div>
      </div>

      <Dispatch />
    </main>
  );
}
