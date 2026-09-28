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
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCirLamEpXG9cToa4EOsCnyL3BVWvR1M0ZUd7e',
  },
  {
    id: 'breach-cover',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCtvvxhMsTokwtWSCKHZy710dYzip9cuJgEVRa',
  },
  {
    id: 'breach-1',
    title: 'Breach — Issue #1',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCiL1TlNpXG9cToa4EOsCnyL3BVWvR1M0ZUd7e',
  },
  {
    id: 'breach-art-a',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCvujmmuwnr6QhBCf01XYDbMTEa2JVi8HIeFyL',
  },
  {
    id: 'breach-art-b',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCNsk8BormyksCi7f4MLRxgTSruQ3hwIcJlj9V',
  },
  {
    id: 'breach-2',
    title: 'Breach — Issue #2',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCk0hUKGVetT2M4N5FXZRKsny8JVLdw7rCjOS3',
  },
  {
    id: 'breach-art-c',
    title: 'Breach',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCOW7ejeydnSvhkqm0O9XUjIeaiTAs1W3LltbM',
  },
  {
    id: 'swapped',
    title: 'Swapped',
    url: 'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCt0wwZmsTokwtWSCKHZy710dYzip9cuJgEVRa',
  },
];
