/**
 * Editorial overlay for the catalogue: the copy the CMS does not hold (or holds
 * less well), keyed by series slug and issue slug (docs/design/direction.md §4, §9).
 *
 * Loglines, issue synopses and cover lines here are written in the Edition's
 * confirmed voice: editorial structure, punchy comics-native copy, third person,
 * nothing invented beyond the existing synopses. An issue `synopsis` overrides the
 * CMS description until the CMS holds the final wording.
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
  /** Editorial synopsis for the issue page (and shares); overrides the CMS description while present. */
  synopsis?: string;
  /** One concrete present-tense sentence (≤ 16 words). Kept for sharing and future use; the home hero is the studio's now. */
  coverLine?: string;
}

export const SERIES_CONTENT: Record<string, SeriesContent> = {
  breach: {
    logline: 'Onari, a thief, and Yubanna, a fellow thief, take on the Regime. A general is already on their trail.',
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
    logline: 'A lawyer and a lobbyist swap bodies at a Lagos festival. To swap back, both have to agree.',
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
    synopsis:
      'In a future Nigeria, a thief named Onari teams up with Yubanna to take on the Regime. Their target: the High Rise City in Abuja. A general is already on their trail.',
    coverLine: 'Onari and Yubanna take on the Regime, with a general already on their trail.',
  },
  'breach-issue-2': {
    catalogueNumber: 2,
    synopsis:
      'The fight moves into the Forsaken. Onari is still reluctant to join it, but the people there need saving — and doing nothing is no longer an option.',
    coverLine: 'The fight moves into the Forsaken. Onari is still reluctant — but the people there need someone to stand up.',
  },
  swapped: {
    catalogueNumber: 3,
    synopsis:
      "A lawyer and a lobbyist buy bracelets at a Lagos festival and walk away in each other's bodies. To swap back, both have to agree — which is tricky with an arranged marriage and a corporate power play in Abuja, and trickier still with love and jealousy in the mix.",
    coverLine: 'Two strangers swap bodies at a Lagos festival. Agreeing to swap back is the hard part.',
  },
};
