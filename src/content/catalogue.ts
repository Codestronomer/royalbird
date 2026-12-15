/**
 * Editorial overlay for the catalogue: the fields the CMS does not hold yet
 * (docs/design/direction.md §9). Keyed by series slug and issue slug.
 *
 * DRAFT COPY — every logline and cover line below is written from the existing
 * synopses as a placeholder. The writers own the final wording.
 * Credits are NOT stored here; they come from the CMS and placeholder names
 * ("John Doe") are filtered out by `buildCredits`.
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

export interface SeriesContent {
  /** One sentence: who + what they want + what stands in the way (≤ 25 words). */
  logline: string;
  keyArt: KeyArt;
  status: 'ongoing' | 'complete';
}

export interface IssueContent {
  /** Imprint-wide catalogue number (RB 001 = 1). Assigned in order of first publication; never reused. */
  catalogueNumber: number;
  /** One concrete present-tense sentence for the home cover story (≤ 16 words). */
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
