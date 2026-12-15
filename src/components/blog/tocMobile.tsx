import { TocList, type TocHeading } from '~/components/blog/tableOfContents';

/**
 * Contents disclosure under the byline below 1200px (§7.12). A native
 * `<details>` element: no floating button, no client JavaScript.
 */
export default function TocMobile({ headings }: { headings: TocHeading[] }) {
  if (headings.length === 0) return null;
  return (
    <details className="rb-toc-inline">
      <summary className="rb-toc-inline__summary">Contents</summary>
      <nav className="rb-toc-inline__panel" aria-label="Contents">
        <TocList headings={headings} />
      </nav>
    </details>
  );
}
