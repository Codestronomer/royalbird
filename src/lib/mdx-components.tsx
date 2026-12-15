import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import CustomImage from '~/components/blog/customImage';

type HeadingTag = 'h2' | 'h3' | 'h4';

const heading = (Tag: HeadingTag) =>
  function MdxHeading({ children, className, ...props }: ComponentPropsWithoutRef<HeadingTag>) {
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  };

/**
 * MDX elements for journal bodies, styled by `.rb-prose` in
 * `src/styles/rb/editorial.css`. The page owns the single H1, so even a stray
 * body H1 renders as H2.
 */
export const mdxComponents = {
  h1: heading('h2'),
  h2: heading('h2'),
  h3: heading('h3'),
  h4: heading('h4'),

  p: ({ children, className, ...props }: ComponentPropsWithoutRef<'p'>) => (
    <p className={className} {...props}>
      {children}
    </p>
  ),

  a: ({ children, className, href, ...props }: ComponentPropsWithoutRef<'a'>) => (
    <a href={href} className={className} {...props}>
      {children}
    </a>
  ),

  ul: ({ children, className, ...props }: ComponentPropsWithoutRef<'ul'>) => (
    <ul className={className} {...props}>
      {children}
    </ul>
  ),

  ol: ({ children, className, ...props }: ComponentPropsWithoutRef<'ol'>) => (
    <ol className={className} {...props}>
      {children}
    </ol>
  ),

  li: ({ children, className, ...props }: ComponentPropsWithoutRef<'li'>) => (
    <li className={className} {...props}>
      {children}
    </li>
  ),

  blockquote: ({ children, className, ...props }: ComponentPropsWithoutRef<'blockquote'>) => (
    <blockquote className={className} {...props}>
      {children}
    </blockquote>
  ),

  code: ({ children, className, ...props }: ComponentPropsWithoutRef<'code'>) => (
    <code className={className} {...props}>
      {children}
    </code>
  ),

  pre: ({ children, className, ...props }: ComponentPropsWithoutRef<'pre'>) => (
    <pre className={['rb-prose__pre', className].filter(Boolean).join(' ')} {...props}>
      {children}
    </pre>
  ),

  hr: ({ className, ...props }: ComponentPropsWithoutRef<'hr'>) => (
    <hr className={['rb-prose__rule', className].filter(Boolean).join(' ')} {...props} />
  ),

  // Tables scroll inside their own box on narrow screens (§7.12).
  table: ({ children, className, ...props }: ComponentPropsWithoutRef<'table'>) => (
    <div className="rb-prose__table-wrap">
      <table className={className} {...props}>
        {children}
      </table>
    </div>
  ),

  th: ({ children, className, ...props }: ComponentPropsWithoutRef<'th'>) => (
    <th className={className} {...props}>
      {children}
    </th>
  ),

  td: ({ children, className, ...props }: ComponentPropsWithoutRef<'td'>) => (
    <td className={className} {...props}>
      {children}
    </td>
  ),

  img: ({ src, alt, width, height, title, className }: ComponentPropsWithoutRef<'img'>) => (
    <CustomImage
      src={typeof src === 'string' ? src : ''}
      alt={alt ?? ''}
      width={width}
      height={height}
      className={className}
      caption={title ?? undefined}
    />
  ),

  // Editorial notes used inside posts: a quiet sunk well.
  Callout: ({ children, title }: { children?: ReactNode; title?: string; type?: string }) => (
    <aside className="rb-callout">
      {title ? <p className="rb-label rb-callout__title">{title}</p> : null}
      <div className="rb-callout__body">{children}</div>
    </aside>
  ),

  // A captioned inset; without artwork it reads as a titled extract between hairlines.
  ComicPanel: ({ children, caption }: { children?: ReactNode; caption?: string }) => (
    <figure className="rb-panel">
      <div className="rb-panel__body">{children}</div>
      {caption ? <figcaption className="rb-small rb-muted rb-panel__caption">{caption}</figcaption> : null}
    </figure>
  ),
};
