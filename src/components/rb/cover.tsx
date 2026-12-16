import TransitionLink from '~/components/rb/motion/transition-link';
import CoverImage from '~/components/comic/coverImage';

interface CoverProps {
  src?: string;
  /** Accessible description, e.g. "Cover of Breach — No. 02". Ignored when `href` is set (the link is named instead). */
  alt: string;
  /** Shown on the fallback block when the image is missing or fails. */
  fallbackTitle: string;
  /** s = 96px, m = 220px, l = 460px (max widths); omit to fill the parent. */
  size?: 's' | 'm' | 'l';
  /** `next/image` sizes attribute for the rendered width. */
  sizes: string;
  priority?: boolean;
  /** Makes the cover a link; it lifts on hover (pointer devices). */
  href?: string;
  /** Accessible name for the link, e.g. "Breach — No. 02". Required with `href`. */
  linkLabel?: string;
  /** Use on Night grounds so the fallback block matches. */
  tone?: 'paper' | 'dark';
}

/**
 * A cover at the US-trim ratio (663 × 1025) with the print shadow. Never crops
 * or overlays the artwork; a missing image falls back to a title card (§6.6).
 */
export default function Cover({
  src,
  alt,
  fallbackTitle,
  size,
  sizes,
  priority = false,
  href,
  linkLabel,
  tone = 'paper',
}: CoverProps) {
  const className = ['rb-cover', size ? `rb-cover--${size}` : ''].filter(Boolean).join(' ');
  const image = (
    <CoverImage
      src={src}
      alt={href ? '' : alt}
      fallbackTitle={fallbackTitle}
      fill
      sizes={sizes}
      priority={priority}
      tone={tone}
    />
  );

  if (href) {
    return (
      <TransitionLink href={href} className={className} aria-label={linkLabel ?? alt}>
        {image}
      </TransitionLink>
    );
  }
  return <div className={className}>{image}</div>;
}
