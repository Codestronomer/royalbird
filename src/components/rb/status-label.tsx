import type { IssueStatus } from '~/lib/catalogue';

const TEXT: Record<IssueStatus, string> = {
  new: 'New',
  'out-now': 'Out now',
  forthcoming: 'Forthcoming',
};

/** Status as a text label, never an outlined pill (§5.7). Pass `text` to override, e.g. "Spring 2027". */
export default function StatusLabel({ status, text }: { status: IssueStatus; text?: string }) {
  return <span className={`rb-status rb-status--${status}`}>{text ?? TEXT[status]}</span>;
}
