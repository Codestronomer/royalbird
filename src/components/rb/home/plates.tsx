import CoverImage from '~/components/comic/coverImage';
import { PLATES, PLATE_OPENER, type Plate } from '~/content/plates';
import { formatIssueNo } from '~/lib/editorial';
import PlatesControls from './plates-controls';

const ROW_ID = 'rb-plates-row';
const pad2 = (n: number) => String(n).padStart(2, '0');

/** "Plate 04" and the series line, e.g. "Breach · No. 01". */
const captionText = (series: string, issue?: number) =>
  issue ? `${series} · ${formatIssueNo(issue)}` : series;

/** The gallery: the ensemble poster is plate 01 and the first slide (owner request). */
const ALL_PLATES: readonly Plate[] = [PLATE_OPENER, ...PLATES];

interface PlatesProps {
  /** URL of artwork already shown above on this page (the cover story's key art): not repeated as a plate. */
  excludeSrc?: string;
}

/**
 * Plates (direction.md §7.9, adjusted): one continuous, snap-scrolling gallery
 * of numbered, captioned plates on the Night ground. The ensemble poster opens
 * the row as plate 01 instead of sitting above it as a separate opener, so the
 * counter, the captions and the scroll focus all agree. Focus is the row's
 * scroll-linked animation in home.css ("plate focus").
 */
export default function Plates({ excludeSrc }: PlatesProps = {}) {
  // Nothing on the home page shows the same artwork twice (direction.md §1, §8.1): a plate that
  // is the cover story's key art is left out; the rest are numbered 01… within the page.
  const gallery = excludeSrc ? ALL_PLATES.filter((plate) => plate.url !== excludeSrc) : ALL_PLATES;
  // Scaling rule (§10): fewer than four plates in total → the plate alone, no controls.
  const showControls = gallery.length >= 4;

  return (
    <section className="rb-section rb-ground-night rb-plates" aria-labelledby="plates-title">
      <div className="rb-wrap rb-plates__head" data-reveal-stagger>
        <div className="rb-plates__heading">
          <p className="rb-label rb-plates__kicker">Plates</p>
          <h2 id="plates-title" className="rb-heading rb-plates__title">
            From the drawing board
          </h2>
        </div>
        {showControls ? <PlatesControls rowId={ROW_ID} count={gallery.length} /> : null}
      </div>

      <div className="rb-plates__row" id={ROW_ID} role="region" aria-label="Plates" tabIndex={0}>
        {gallery.map((plate, index) => (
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
              <span className="rb-label rb-plates__plate-no">Plate {pad2(index + 1)}</span>
              <span className="rb-small rb-plates__caption-text">
                {captionText(plate.series, plate.issue)}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
