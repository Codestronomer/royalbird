import type { Metadata } from 'next';
import Dispatch from '~/components/rb/dispatch';
import CatalogueSeries from '~/components/rb/comics/catalogue-series';
import IssuesIndex from '~/components/rb/comics/issues-index';
import { getCatalogue } from '~/lib/catalogue';
import { joinMeta } from '~/lib/editorial';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Comics',
  description:
    'We publish two series from Abuja: a science-fiction thriller set in a future Nigeria, and a body-swap comedy that starts at a Lagos festival.',
  alternates: { canonical: '/comics' },
};

const countOf = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** The catalogue (§8.2): header, one spread per series, then the issue index. */
export default async function ComicsPage() {
  const catalogue = await getCatalogue();
  const { totals } = catalogue;
  const countLine = joinMeta([
    totals.series > 0 ? countOf(totals.series, 'series', 'series') : '',
    totals.issues > 0 ? countOf(totals.issues, 'issue', 'issues') : '',
    totals.pages > 0 ? countOf(totals.pages, 'page', 'pages') : '',
  ]);

  return (
    <main className="rb-cat">
      <header className="rb-cat-head">
        <div className="rb-wrap rb-cols rb-cat-head__grid">
          <div className="rb-cat-head__title">
            <h1 className="rb-display-l rb-cat-head__h1">Comics</h1>
          </div>
          <div className="rb-cat-head__aside">
            <p className="rb-body-l rb-cat-head__intro">
              We publish two series from Abuja: a science-fiction thriller set in a future Nigeria,
              and a body-swap comedy that starts at a Lagos festival.
            </p>
            {countLine ? <p className="rb-small rb-muted rb-num rb-cat-head__count">{countLine}</p> : null}
          </div>
        </div>
      </header>

      {catalogue.series.length === 0 ? (
        // TODO(owner): confirm empty-catalogue wording with the writers.
        <section className="rb-cat-empty" aria-labelledby="catalogue-empty-title">
          <div className="rb-wrap rb-cols">
            <hr className="rb-oxford rb-cat-rule" />
            <div className="rb-cat-empty__body">
              <h2 id="catalogue-empty-title" className="rb-heading">
                No issues yet
              </h2>
              <p className="rb-body rb-muted">Nothing has been published in the catalogue yet. Check back soon.</p>
            </div>
          </div>
        </section>
      ) : (
        <>
          {catalogue.series.map((series, index) => (
            <CatalogueSeries key={series.slug} series={series} flip={index % 2 === 1} first={index === 0} />
          ))}
          <IssuesIndex issues={catalogue.issues} />
        </>
      )}

      <Dispatch />
    </main>
  );
}
