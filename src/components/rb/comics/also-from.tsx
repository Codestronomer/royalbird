import Link from 'next/link';
import Cover from '~/components/rb/cover';
import type { SeriesView } from '~/lib/catalogue';

/** The other series in the catalogue, compact (§8.3). Omitted when there are none. */
export default function AlsoFrom({ series }: { series: SeriesView[] }) {
  if (series.length === 0) return null;

  return (
    <section className="rb-cols rb-issue-sub rb-also" aria-labelledby="also-from-title">
      <h2 id="also-from-title" className="rb-label rb-issue-sub__label">
        Also from Royal Bird
      </h2>
      <ul className="rb-also__list rb-issue-sub__body" role="list" data-reveal-stagger="">
        {series.map((item) => (
          <li key={item.slug} className="rb-also__item">
            <Cover
              src={item.latest.coverImage}
              alt={`Cover of ${item.latest.title}`}
              fallbackTitle={item.title}
              size="s"
              sizes="96px"
              href={`/comics/${item.latest.slug}`}
              linkLabel={`${item.title} — ${item.latest.noLabel}`}
            />
            <div className="rb-also__text">
              <h3 className="rb-title">{item.title}</h3>
              <p className="rb-small rb-also__logline">{item.logline}</p>
              <Link href={`/comics/${item.first.slug}`} className="rb-link">
                About the series
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
