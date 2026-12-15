export interface TocHeading {
  id: string;
  text: string;
}

/**
 * Contents links shared by the sticky margin list and the inline disclosure.
 * Headings are computed on the server from the post source (see `processBlogSource`),
 * with ids assigned to the rendered headings by the same slugger.
 */
export function TocList({ headings }: { headings: TocHeading[] }) {
  return (
    <ol className="rb-toc__list">
      {headings.map((heading) => (
        <li key={heading.id}>
          <a href={`#${heading.id}`} className="rb-toc__link">
            {heading.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * Sticky contents list for the left margin at ≥ 1200px (§7.12).
 * Below that the CSS hides it and `TocMobile` (a <details> disclosure) takes over.
 */
export default function TableOfContents({ headings }: { headings: TocHeading[] }) {
  if (headings.length === 0) return null;
  return (
    <nav className="rb-toc" aria-label="Contents">
      <p className="rb-label rb-toc__label">Contents</p>
      <TocList headings={headings} />
    </nav>
  );
}
