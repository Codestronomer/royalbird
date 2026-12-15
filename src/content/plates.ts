/**
 * Plates: numbered, captioned artwork (docs/design/direction.md §5.4, §7.9).
 * All are 16:9. URLs point at the optimised uploads (2560w JPEG) except where
 * the original was already small enough.
 *
 * Captions name the series and issue only. Page numbers and artist credits are
 * added here once the team confirms them; never invent them.
 */

export interface Plate {
  id: string;
  url: string;
  /** Intrinsic size, used for `next/image` and to reserve the ratio. */
  width: number;
  height: number;
  /** Describes the scene for screen readers. */
  alt: string;
  series: string;
  /** Issue number, when the plate comes from a specific issue. */
  issue?: number;
  page?: number;
  artist?: string;
}

/** The ensemble poster: opens the plates section and the Studio page. */
export const PLATE_OPENER: Plate = {
  id: 'royal-bird',
  url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCQpQPkkNSHnf78926VZhOJkgbztoGBvpIKa0W',
  width: 2560,
  height: 1426,
  alt: 'The Royal Bird Studios logo beside the full cast of characters, led by a woman in a blue combat suit holding a large energy weapon.',
  series: 'Royal Bird Studios',
};

export const PLATES: Plate[] = [
  {
    id: 'breach-cover',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCtvvxhMsTokwtWSCKHZy710dYzip9cuJgEVRa',
    width: 2560,
    height: 1440,
    alt: 'The Breach crew leaping into action against an orange background.',
    series: 'Breach',
  },
  {
    id: 'breach-1',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCNXae2LrmyksCi7f4MLRxgTSruQ3hwIcJlj9V',
    width: 2560,
    height: 1438,
    alt: 'Two leads stand side by side with folded arms inside a green comic panel.',
    series: 'Breach',
    issue: 1,
  },
  {
    id: 'breach-art-a',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCD4qzNZU8Mtmdp0oQEKzHZn9Xyv7uc1lFiWA2',
    width: 2560,
    height: 1440,
    alt: 'Onari dives through a burst of electricity as a device spins away.',
    series: 'Breach',
  },
  {
    id: 'breach-art-b',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCiW5MWgpXG9cToa4EOsCnyL3BVWvR1M0ZUd7e',
    width: 2560,
    height: 1440,
    alt: 'A standoff at sunset: two figures aim weapons at each other.',
    series: 'Breach',
  },
  {
    id: 'breach-2',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCSsMcSWH2TpkQoJyvDgn93mZwOBP6z7FRjVGi',
    width: 2560,
    height: 1438,
    alt: 'An action panel with orange speed lines as Onari lunges toward a spinning sphere.',
    series: 'Breach',
    issue: 2,
  },
  {
    id: 'breach-art-c',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCEYFAHyuzefxVUGrocMK9m61J5LhqkZdFlW2N',
    width: 2560,
    height: 1440,
    alt: 'A close-up of a man in a red-lit corridor as a girl watches through a vent.',
    series: 'Breach',
  },
  {
    id: 'swapped',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCt0wwZmsTokwtWSCKHZy710dYzip9cuJgEVRa',
    width: 2560,
    height: 1440,
    alt: 'Three men in bright shirts react with surprise against a glowing teal background.',
    series: 'Swapped',
    issue: 1,
  },
];
