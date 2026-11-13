export interface ArtSlide {
  id: string;
  title: string;
  url: string;
}

/**
 * Art used by the featured-art slideshow — the same set shown on the original
 * landing page, now served through next/image for responsive, optimized
 * delivery (the host `*.ufs.sh` is allow-listed in next.config.js).
 */
export const FEATURED_ART: ArtSlide[] = [
  {
    id: 'royal-bird',
    title: 'Royal Bird Studios',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCQpQPkkNSHnf78926VZhOJkgbztoGBvpIKa0W',
  },
  {
    id: 'breach-cover',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCtvvxhMsTokwtWSCKHZy710dYzip9cuJgEVRa',
  },
  {
    id: 'breach-1',
    title: 'Breach — Issue #1',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCNXae2LrmyksCi7f4MLRxgTSruQ3hwIcJlj9V',
  },
  {
    id: 'breach-art-a',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCD4qzNZU8Mtmdp0oQEKzHZn9Xyv7uc1lFiWA2',
  },
  {
    id: 'breach-art-b',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCiW5MWgpXG9cToa4EOsCnyL3BVWvR1M0ZUd7e',
  },
  {
    id: 'breach-2',
    title: 'Breach — Issue #2',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCSsMcSWH2TpkQoJyvDgn93mZwOBP6z7FRjVGi',
  },
  {
    id: 'breach-art-c',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCEYFAHyuzefxVUGrocMK9m61J5LhqkZdFlW2N',
  },
  {
    id: 'swapped',
    title: 'Swapped',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCt0wwZmsTokwtWSCKHZy710dYzip9cuJgEVRa',
  },
];
