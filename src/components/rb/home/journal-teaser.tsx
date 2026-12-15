import Link from 'next/link';

export interface JournalEntry {
  slug: string;
  title: string;
  /** Post description. */
  deck: string;
  category: string;
  /** "Dec 2025" */
  dateLabel: string;
  author: string;
}

interface JournalTeaserProps {
  entries: JournalEntry[];
}

/**
 * From the journal (direction.md §7.11, §8.1): a text-only lead entry and the
 * remaining posts as list rows. Only rendered with three or more real posts;
 * journal images stay off (`SHOW_POST_IMAGES` is false).
 */
export default function JournalTeaser({ entries }: JournalTeaserProps) {
  const [lead, ...rest] = entries;
  if (!lead) return null;

  return (
    <section className="rb-section rb-ground-paper rb-journal-teaser" aria-labelledby="journal-teaser-title">
      <div className="rb-wrap">
        <hr className="rb-oxford" />
        <div className="rb-journal-teaser__head">
          <h2 id="journal-teaser-title" className="rb-label rb-journal-teaser__kicker">
            From the journal
          </h2>
          <Link href="/blog" className="rb-link rb-journal-teaser__all">
            All journal entries
          </Link>
        </div>

        <article className="rb-journal-teaser__lead" data-reveal>
          <div className="rb-journal-teaser__lead-main">
            <p className="rb-label rb-journal-teaser__meta">
              {lead.category}
              {lead.dateLabel ? (
                <>
                  {' · '}
                  <time className="rb-num">{lead.dateLabel}</time>
                </>
              ) : null}
            </p>
            <h3 className="rb-display-m rb-journal-teaser__lead-title">
              <Link href={`/blog/${lead.slug}`} className="rb-journal-teaser__headline-link">
                {lead.title}
              </Link>
            </h3>
          </div>
          <div className="rb-journal-teaser__lead-side">
            {lead.deck ? <p className="rb-deck rb-journal-teaser__lead-deck">{lead.deck}</p> : null}
            {lead.author ? (
              <p className="rb-small rb-muted rb-journal-teaser__byline">By {lead.author}</p>
            ) : null}
          </div>
        </article>

        {rest.length > 0 ? (
          <ul className="rb-journal-teaser__list" data-reveal-stagger="1" data-reveal-size="s">
            {rest.map((entry) => (
              <li key={entry.slug}>
                <Link href={`/blog/${entry.slug}`} className="rb-journal-teaser__row">
                  <span className="rb-label rb-num rb-journal-teaser__row-date">{entry.dateLabel}</span>
                  <div className="rb-journal-teaser__row-body">
                    <h3 className="rb-title rb-journal-teaser__row-title">{entry.title}</h3>
                    {entry.deck ? (
                      <span className="rb-small rb-muted rb-journal-teaser__row-deck">{entry.deck}</span>
                    ) : null}
                  </div>
                  <span className="rb-label rb-journal-teaser__row-cat">{entry.category}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
