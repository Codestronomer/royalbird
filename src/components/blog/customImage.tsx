import CoverImage from '~/components/comic/coverImage';

interface CustomImageProps {
  src: string;
  alt?: string;
  width?: string | number;
  height?: string | number;
  className?: string;
  caption?: string;
}

const toDimension = (value: string | number | undefined, fallback: number): number => {
  const parsed = typeof value === 'number' ? value : parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

/** Some CMS images carry their size in the URL (?w=800&h=600); use it to reserve the ratio. */
function dimensionsFromSrc(src: string): { width: number; height: number } | null {
  try {
    const url = new URL(src, 'https://royalbirdstudios.com');
    const width = parseInt(url.searchParams.get('w') ?? '', 10);
    const height = parseInt(url.searchParams.get('h') ?? '', 10);
    if (Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0) {
      return { width, height };
    }
  } catch {
    /* fall through to the defaults */
  }
  return null;
}

/**
 * Image inside journal prose (direction.md §7.12, §6.6). Reserves its ratio and
 * falls back to a title card through CoverImage if the file fails to load.
 * Figures may run wider than the 68ch measure, up to the article column (10 cols).
 */
export default function CustomImage({
  src,
  alt = '',
  width: widthProp,
  height: heightProp,
  className = '',
  caption,
}: CustomImageProps) {
  const fromSrc = dimensionsFromSrc(src);
  const width = toDimension(widthProp, fromSrc?.width ?? 800);
  const height = toDimension(heightProp, fromSrc?.height ?? 600);

  return (
    <figure className={['rb-prose__figure', className].filter(Boolean).join(' ')}>
      <div className="rb-prose__figure-frame" style={{ aspectRatio: `${width} / ${height}` }}>
        <CoverImage
          src={src}
          alt={alt}
          fallbackTitle={alt || 'Illustration'}
          fill
          sizes="(min-width: 1200px) 1040px, 92vw"
          quality={80}
        />
      </div>
      {caption ? <figcaption className="rb-prose__caption">{caption}</figcaption> : null}
    </figure>
  );
}
