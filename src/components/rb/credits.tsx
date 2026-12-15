import { joinNames, type Credit } from '~/lib/editorial';

/**
 * Credits colophon (§5.3, §7.8): role as a label, names as body text.
 * Renders nothing when there are no real credits.
 */
export default function Credits({ credits, className }: { credits: Credit[]; className?: string }) {
  if (credits.length === 0) return null;
  return (
    <dl className={['rb-credits', className].filter(Boolean).join(' ')}>
      {credits.map((credit) => (
        <div key={credit.role}>
          <dt>{credit.role}</dt>
          <dd>{joinNames(credit.names)}</dd>
        </div>
      ))}
    </dl>
  );
}
