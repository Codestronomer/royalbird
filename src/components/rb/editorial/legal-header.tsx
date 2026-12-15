import { formatDateLong } from '~/lib/editorial';

/**
 * Legal page header (§8.8): kicker "LEGAL", display-m title, intro deck and the
 * "Last updated" line, followed by one 68ch prose column.
 */
export default function LegalHeader({
  title,
  intro,
  lastUpdated,
}: {
  title: string;
  intro: string;
  /** ISO date, e.g. "2025-12-08" → "Last updated 8 December 2025". */
  lastUpdated: string;
}) {
  return (
    <header className="rb-legal__head">
      <p className="rb-label">Legal</p>
      <h1 className="rb-display-m rb-legal__title">{title}</h1>
      <p className="rb-deck rb-legal__intro">{intro}</p>
      <p className="rb-small rb-muted rb-legal__updated">Last updated {formatDateLong(lastUpdated)}</p>
    </header>
  );
}
