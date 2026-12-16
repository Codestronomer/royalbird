/**
 * Editorial formatting rules (docs/design/direction.md §4, §5).
 * Pure functions: no React, no I/O. Everything the UI shows about an issue
 * (numbers, dates, credits, synopsis) goes through here so formats stay
 * consistent across pages.
 */

export interface Credit {
  /** Role label as shown, e.g. "Written by". */
  role: string;
  names: string[];
}

const PLACEHOLDER_NAMES = new Set([
  'unknown artist',
  'unknown writer',
  'unknown',
  'john doe',
  'jane doe',
  'tim buck',
  'n/a',
  'na',
  'tbd',
  '-',
  '—',
]);

const pad2 = (n: number): string => String(Math.trunc(n)).padStart(2, '0');

/** "No. 02" — issue number within a series. */
export const formatIssueNo = (n: number): string => `No. ${pad2(n)}`;

/** "Breach · No. 02". Always built from series title + number, never the free-text title. Never an em dash. */
export const formatIssueTitle = (seriesTitle: string, n: number): string =>
  `${seriesTitle} · ${formatIssueNo(n)}`;

/** "RB 003" — imprint-wide catalogue number (§5.1). */
export const formatCatalogueNumber = (n: number): string => `RB ${String(Math.trunc(n)).padStart(3, '0')}`;

/** "RB 001–002" for a run of catalogue numbers, or "RB 003" for one. */
export const formatCatalogueRange = (numbers: number[]): string => {
  if (numbers.length === 0) return '';
  const sorted = [...numbers].sort((a, b) => a - b);
  const first = sorted[0]!;
  const last = sorted[sorted.length - 1]!;
  if (first === last) return formatCatalogueNumber(first);
  return `RB ${String(first).padStart(3, '0')}–${String(last).padStart(3, '0')}`;
};

const toDate = (value?: string | Date | null): Date | null => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** "23 December 2025" — for running text. Empty string when the date is missing. */
export const formatDateLong = (value?: string | Date | null): string => {
  const d = toDate(value);
  if (!d) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
};

/** "Dec 2025" — for compact meta. */
export const formatDateCompact = (value?: string | Date | null): string => {
  const d = toDate(value);
  if (!d) return '';
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
};

/** "24 pages". */
export const formatPages = (n?: number | null): string => {
  if (!n || n < 1) return '';
  return `${n} ${n === 1 ? 'page' : 'pages'}`;
};

/** Turns "5 mins", "5 min read", "12" into "About 5 minutes". Unknown input gives "". */
export const formatReadTime = (value?: string | number | null): string => {
  if (value == null) return '';
  const match = /(\d+)/.exec(String(value));
  if (!match) return '';
  const minutes = Number(match[1]);
  if (!minutes) return '';
  return `About ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
};

/** "6 minute read" for articles. */
export const formatReadingMinutes = (minutes?: number | null): string => {
  if (!minutes || minutes < 1) return '';
  return `${minutes} minute read`;
};

/** "A", "A and B", "A, B and C". */
export const joinNames = (names: string[]): string => {
  const list = names.filter(Boolean);
  if (list.length <= 1) return list[0] ?? '';
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
};

const capitalise = (word: string): string =>
  word ? word.charAt(0).toUpperCase() + word.slice(1).toLowerCase() : word;

/**
 * Cleans a person's name: trims, drops placeholders ("Unknown Artist",
 * "John Doe"), and fixes SHOUTING or all-lowercase casing. Returns '' for
 * names that should not be shown.
 */
export const normaliseName = (value?: string | null): string => {
  const raw = (value ?? '').replace(/\s+/g, ' ').trim();
  if (!raw || PLACEHOLDER_NAMES.has(raw.toLowerCase())) return '';
  const shouting = raw === raw.toUpperCase() && /[A-Z]/.test(raw);
  const whispering = raw === raw.toLowerCase();
  if (!shouting && !whispering) return raw;
  return raw
    .split(' ')
    .map((part) => part.split('-').map(capitalise).join('-'))
    .join(' ');
};

/** Splits "A, B and C" / "A & B" style fields into clean names. */
export const splitNames = (value?: string | null): string[] =>
  (value ?? '')
    .split(/,|&|\band\b/i)
    .map(normaliseName)
    .filter(Boolean);

export interface CreditSource {
  writer?: string | null;
  artist?: string | null;
  colorist?: string | null;
  letterer?: string | null;
  coverArtist?: string | null;
  editor?: string | null;
}

/**
 * Credits in the fixed order of §5.3: Written by · Art by · Colours by ·
 * Letters by · Cover by · Edited by. Roles without a real name are omitted.
 */
export const buildCredits = (source: CreditSource): Credit[] => {
  const rows: Array<[string, string | null | undefined]> = [
    ['Written by', source.writer],
    ['Art by', source.artist],
    ['Colours by', source.colorist],
    ['Letters by', source.letterer],
    ['Cover by', source.coverArtist],
    ['Edited by', source.editor],
  ];
  return rows
    .map(([role, value]) => ({ role, names: splitNames(value) }))
    .filter((credit) => credit.names.length > 0);
};

/**
 * Tidies a synopsis from the CMS: collapses hard line breaks and runs of
 * whitespace, capitalises sentence starts, and ends on a full stop.
 */
export const cleanSynopsis = (value?: string | null): string => {
  let text = (value ?? '').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  text = text.replace(/(^|[.!?]\s+)([a-z])/g, (_m, lead: string, ch: string) => lead + ch.toUpperCase());
  if (!/[.!?…”"']$/.test(text)) text += '.';
  return text;
};

/** First sentence of a block of text, for logline fallbacks. */
export const firstSentence = (value?: string | null): string => {
  const text = cleanSynopsis(value);
  if (!text) return '';
  const match = /^.*?[.!?](?=\s|$)/.exec(text);
  return (match ? match[0] : text).trim();
};

/** "comedy" → "Comedy"; keeps hyphens and existing capitals ("Sci-fi"). */
export const formatGenre = (value: string): string => {
  const v = value.trim();
  return v ? v.charAt(0).toUpperCase() + v.slice(1) : v;
};

/** "ALL" → "All ages"; "13+" stays. */
export const formatAgeRating = (value?: string | null): string => {
  if (!value) return '';
  return value.toUpperCase() === 'ALL' ? 'All ages' : value;
};

/** Joins non-empty parts with the editorial separator: "24 pages · About 5 minutes". */
export const joinMeta = (parts: Array<string | null | undefined | false>): string =>
  parts.filter((p): p is string => Boolean(p)).join(' · ');
