/**
 * Editorial overlay for the catalogue: fields the CMS does not hold, or holds
 * differently (docs/design/direction.md §9). Keyed by series slug and issue slug.
 *
 * Loglines and cover lines are the previous draft copy, written from the existing
 * synopses as placeholders (reverted at the owner's request; the writers own the
 * final wording). Issue synopses come from the CMS. Series `credits` override the
 * CMS credit fields where the studio has supplied the real crew (Breach); names
 * on the CMS placeholder list ("John Doe") are filtered out by `buildCredits`.
 */

export interface KeyArt {
  url: string;
  width: number;
  height: number;
  alt: string;
  /** CSS object-position for crops, e.g. '50% 30%'. */
  focal?: string;
  credit?: string;
}

export interface ContentCredit {
  /** Role label as shown (rendered in caps by the credits list), e.g. "Story and script". */
  role: string;
  names: string[];
}

export interface SeriesContent {
  /** One sentence: who + what they want + what stands in the way (≤ 25 words). */
  logline: string;
  keyArt: KeyArt;
  status: 'ongoing' | 'complete';
  /** Real crew for the series, when supplied: replaces the CMS credits on every issue. */
  credits?: ContentCredit[];
}

export interface IssueContent {
  /** Imprint-wide catalogue number (RB 001 = 1). Assigned in order of first publication; never reused. */
  catalogueNumber: number;
  /** One concrete present-tense sentence (≤ 16 words). Kept for sharing and future use; the home hero is the studio's now. */
  coverLine?: string;
}

export const SERIES_CONTENT: Record<string, SeriesContent> = {
  breach: {
    logline: 'A thief scarred by her past takes on the Regime.',
    status: 'ongoing',
    keyArt: {
      // Standoff at sunset (art-b), optimised 2560w.
      url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCiW5MWgpXG9cToa4EOsCnyL3BVWvR1M0ZUd7e',
      width: 2560,
      height: 1440,
      alt: 'Onari and a masked soldier aim weapons at each other against a sunset sky.',
    },
    // Crew supplied by the studio (names normalised to sentence case, as everywhere on the site).
    credits: [
      { role: 'Story and script', names: ['Akano Charles Unr', 'Akano Victor C.'] },
      { role: 'Art and colours', names: ['Emmanuel Ochenjele', 'Nebede Cartzbyneo'] },
      { role: 'Concept art', names: ['Suleiman Bashir'] },
      { role: 'Editor', names: ['Sandra Green'] },
      { role: 'Created by', names: ['Akano Charles'] },
    ],
  },
  swapped: {
    logline: 'A lawyer and a lobbyist swap bodies at a Lagos festival, and both must agree to swap back.',
    status: 'ongoing',
    keyArt: {
      url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCt0wwZmsTokwtWSCKHZy710dYzip9cuJgEVRa',
      width: 2560,
      height: 1440,
      alt: 'Three men in bright shirts react with surprise against a glowing teal background.',
    },
  },
};

export const ISSUE_CONTENT: Record<string, IssueContent> = {
  breach: {
    catalogueNumber: 1,
    coverLine: 'Two thieves, one High Rise City, and a general already on their trail.',
  },
  'breach-issue-2': {
    catalogueNumber: 2,
    coverLine: 'Onari follows the fight into the Forsaken, where something must be done.',
  },
  swapped: {
    catalogueNumber: 3,
    coverLine: 'Two strangers swap bodies in Lagos, and only agreeing can undo it.',
  },
};
