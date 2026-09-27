import Image from 'next/image';

const LIGHT_LOGO =
  'https://velgg90lgs.ufs.sh/f/ymmBhW7qEDZCbpaNxYJTjwQiehyaprgucNE83TskxCXJonmI';

// Transparent PNG lockup cropped from the provided dark-mode artwork.
const DARK_LOGO = '/royalbirdlogo-dark.png';

interface BrandLogoProps {
  dark?: boolean;
  width?: number;
}

/**
 * Renders the brand logo for the active colour scheme.
 * Light: the colour mark on white (multiplied onto the paper).
 * Dark: the white wordmark + coloured bird on transparent, so it sits
 * directly on the dark surface with no white plate.
 */
export default function BrandLogo({ dark = false, width = 108 }: BrandLogoProps) {
  if (dark) {
    // royalbirdlogo-dark.png is 798×420 (transparent lockup).
    const height = Math.round((width * 420) / 798);
    return (
      <span className="lab-logo-chip lab-logo-chip--dark">
        <Image
          src={DARK_LOGO}
          alt=""
          width={width}
          height={height}
          className="lab-logo lab-logo--dark"
          priority
        />
      </span>
    );
  }

  const height = Math.round((width * 444) / 1080);
  return (
    <span className="lab-logo-chip">
      <Image
        src={LIGHT_LOGO}
        alt=""
        width={width}
        height={height}
        className="lab-logo"
        priority
      />
    </span>
  );
}
