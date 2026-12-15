import { describe, expect, it } from 'vitest';
import {
  buildCredits,
  cleanSynopsis,
  firstSentence,
  formatAgeRating,
  formatCatalogueNumber,
  formatCatalogueRange,
  formatDateCompact,
  formatDateLong,
  formatIssueNo,
  formatIssueTitle,
  formatPages,
  formatReadTime,
  joinMeta,
  joinNames,
  normaliseName,
} from './editorial';

describe('issue and catalogue numbers', () => {
  it('pads issue numbers to two digits', () => {
    expect(formatIssueNo(2)).toBe('No. 02');
    expect(formatIssueTitle('Breach', 1)).toBe('Breach — No. 01');
  });
  it('pads catalogue numbers to three digits and builds ranges', () => {
    expect(formatCatalogueNumber(3)).toBe('RB 003');
    expect(formatCatalogueRange([2, 1])).toBe('RB 001–002');
    expect(formatCatalogueRange([3])).toBe('RB 003');
    expect(formatCatalogueRange([])).toBe('');
  });
});

describe('dates and lengths', () => {
  it('formats long and compact dates in UTC, never ISO', () => {
    expect(formatDateLong('2025-12-23T10:00:00Z')).toBe('23 December 2025');
    expect(formatDateCompact('2025-12-23T10:00:00Z')).toBe('Dec 2025');
    expect(formatDateLong(undefined)).toBe('');
    expect(formatDateLong('not a date')).toBe('');
  });
  it('formats pages and reading time', () => {
    expect(formatPages(24)).toBe('24 pages');
    expect(formatPages(1)).toBe('1 page');
    expect(formatPages(0)).toBe('');
    expect(formatReadTime('5 mins')).toBe('About 5 minutes');
    expect(formatReadTime('1 min')).toBe('About 1 minute');
    expect(formatReadTime('N/A')).toBe('');
  });
  it('joins meta parts and skips empty ones', () => {
    expect(joinMeta(['24 pages', '', 'About 5 minutes', undefined, false])).toBe('24 pages · About 5 minutes');
  });
});

describe('names and credits', () => {
  it('drops placeholders and fixes casing', () => {
    expect(normaliseName('John Doe')).toBe('');
    expect(normaliseName('Unknown Artist')).toBe('');
    expect(normaliseName('SANDRA GREEN')).toBe('Sandra Green');
    expect(normaliseName('  emmanuel ochenjele ')).toBe('Emmanuel Ochenjele');
    expect(normaliseName('Sandra Green')).toBe('Sandra Green');
  });
  it('joins names with commas and "and"', () => {
    expect(joinNames(['A'])).toBe('A');
    expect(joinNames(['A', 'B'])).toBe('A and B');
    expect(joinNames(['A', 'B', 'C'])).toBe('A, B and C');
  });
  it('builds credits in the fixed order and omits missing roles', () => {
    expect(buildCredits({ artist: 'EMMANUEL OCHENJELE', writer: 'SANDRA GREEN', letterer: 'Unknown' })).toEqual([
      { role: 'Written by', names: ['Sandra Green'] },
      { role: 'Art by', names: ['Emmanuel Ochenjele'] },
    ]);
    expect(buildCredits({ writer: 'Sandra Green', artist: 'John Doe' })).toEqual([
      { role: 'Written by', names: ['Sandra Green'] },
    ]);
  });
});

describe('synopsis', () => {
  it('collapses line breaks, capitalises sentences and ends with a full stop', () => {
    expect(
      cleanSynopsis("Onari's journey continues into the Forsaken. still reluctant to join the fight, something must be done"),
    ).toBe("Onari's journey continues into the Forsaken. Still reluctant to join the fight, something must be done.");
    expect(cleanSynopsis('When a lawyer\nand a lobbyist swap bodies.')).toBe('When a lawyer and a lobbyist swap bodies.');
  });
  it('extracts the first sentence', () => {
    expect(firstSentence('A thief takes on the Regime. Then it gets worse.')).toBe('A thief takes on the Regime.');
    expect(firstSentence('')).toBe('');
  });
});

describe('labels', () => {
  it('formats age ratings', () => {
    expect(formatAgeRating('ALL')).toBe('All ages');
    expect(formatAgeRating('13+')).toBe('13+');
    expect(formatAgeRating(undefined)).toBe('');
  });
});
