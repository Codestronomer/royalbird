import CoverImage from '~/components/comic/coverImage';
import { PLATES, PLATE_OPENER } from '~/content/plates';
import { formatIssueNo } from '~/lib/editorial';
import PlatesControls from './plates-controls';

const ROW_ID = 'rb-plates-row';
const pad2 = (n: number) => String(n).padStart(2, '0');

/** "Plate 04" and the series line, e.g. "Breach — No. 01". */
const captionText = (series: string, issue?: number) =>
  issue ? `${series} — ${formatIssueNo(issue)}` : series;

/**
 * Plates (direction.md §7.9): the ensemble poster full-bleed at 16:9, then a
 * snap-scrolling row of numbered plates with captions, on the Night ground.
 */
export default function Plates() {
  const total = 1 + PLATES.length;
  // Scaling rule (§10): fewer than four plates in total → the opener only.
  const showRow = total >= 4;

  return (
    <section className="rb-section rb-ground-night rb-plates" aria-labelledby="plates-title">
      <div className="rb-wrap rb-plates__head" data-reveal-stagger>
        <div className="rb-plates__heading">
          <p className="rb-label rb-plates__kicker">Plates</p>
          <h2 id="plates-title" className="rb-heading rb-plates__title">
            From the drawing board
          </h2>
        </div>
        {showRow ? <PlatesControls rowId={ROW_ID} count={PLATES.length} /> : null}
      </div>

      <figure className="rb-plates__opener">
        <div className="rb-plates__opener-frame">
          <CoverImage
            src={PLATE_OPENER.url}
            alt={PLATE_OPENER.alt}
            fallbackTitle={PLATE_OPENER.series}
            fill
            sizes="100vw"
            tone="dark"
          />
        </div>
        <figcaption className="rb-wrap rb-plates__caption">
          <span className="rb-label rb-plates__plate-no">Plate 01</span>
          <span className="rb-small rb-plates__caption-text">{PLATE_OPENER.series}</span>
        </figcaption>
      </figure>

      {showRow ? (
        <div className="rb-plates__row" id={ROW_ID} role="region" aria-label="Plates" tabIndex={0}>
          {PLATES.map((plate, index) => (
            <figure className="rb-plates__item" key={plate.id}>
              <div className="rb-plates__frame" data-motion-live>
                <CoverImage
                  src={plate.url}
                  alt={plate.alt}
                  fallbackTitle={captionText(plate.series, plate.issue)}
                  fill
                  loading="lazy"
                  sizes="(min-width: 1334px) 1000px, (min-width: 572px) 75vw, 430px"
                  tone="dark"
                />
              </div>
              <figcaption className="rb-plates__caption">
                <span className="rb-label rb-plates__plate-no">Plate {pad2(index + 2)}</span>
                <span className="rb-small rb-plates__caption-text">
                  {captionText(plate.series, plate.issue)}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      ) : null}
    </section>
  );
}
