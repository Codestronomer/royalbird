// lib/mdx-components.tsx
import React, { type DetailedHTMLProps, type HTMLAttributes, type OlHTMLAttributes } from 'react'
import type {
  HeadingProps,
  ParagraphProps,
  AnchorProps,
  ListProps,
  ListItemProps,
  CodeProps,
  BlockquoteProps,
  TableProps,
  ImageProps,
  MDXComponentProps
} from '~/types/mdx'
import CustomImage from '~/components/blog/customImage'

export const mdxComponents = {
  // Headings
  h1: ({ children, className = '', ...props }: HeadingProps) => (
    <h1 className={className} {...props}>
      {children}
    </h1>
  ),

  h2: ({ children, className = '', ...props }: HeadingProps) => (
    <h2 className={className} {...props}>
      {children}
    </h2>
  ),

  h3: ({ children, className = '', ...props }: HeadingProps) => (
    <h3 className={className} {...props}>
      {children}
    </h3>
  ),

  h4: ({ children, className = '', ...props }: HeadingProps) => (
    <h4 className={className} {...props}>
      {children}
    </h4>
  ),

  // Paragraph
  p: ({ children, className = '', ...props }: ParagraphProps) => (
    <p className={className} {...props}>
      {children}
    </p>
  ),

  // Anchor
  a: ({ children, className = '', href, ...props }: AnchorProps) => (
    <a href={href} className={className} {...props}>
      {children}
    </a>
  ),

  ul: ({ children, className = '', ...props }: ListProps) => (
    <ul className={className} {...props}>
      {children}
    </ul>
  ),

  ol: ({ children, className = '', ...props }: DetailedHTMLProps<OlHTMLAttributes<HTMLOListElement>, HTMLOListElement>) => (
    <ol className={className} {...props}>
      {children}
    </ol>
  ),

  li: ({ children, className = '', ...props }: ListItemProps) => (
    <li className={className} {...props}>
      {children}
    </li>
  ),

  // Blockquote
  blockquote: ({ children, className = '', ...props }: BlockquoteProps) => (
    <blockquote className={`ink-quote ${className}`} {...props}>
      {children}
    </blockquote>
  ),

  // Code
  code: ({ children, className = '', ...props }: CodeProps) => (
    <code className={`ink-code ${className}`} {...props}>
      {children}
    </code>
  ),

  pre: ({ children, className = '', ...props }: HTMLAttributes<HTMLPreElement>) => (
    <pre className={`ink-pre ${className}`} {...props}>
      {children}
    </pre>
  ),

  // Horizontal Rule
  hr: ({ className = '', ...props }: HTMLAttributes<HTMLHRElement>) => (
    <hr className={`ink-rule ${className}`} {...props} />
  ),

  // Table
  table: ({ children, className = '', ...props }: TableProps) => (
    <div className={`overflow-x-auto ${className}`}>
      <table {...props}>{children}</table>
    </div>
  ),

  th: ({ children, className = '', ...props }: HTMLAttributes<HTMLTableCellElement>) => (
    <th className={className} {...props}>
      {children}
    </th>
  ),

  td: ({ children, className = '', ...props }: HTMLAttributes<HTMLTableCellElement>) => (
    <td className={className} {...props}>
      {children}
    </td>
  ),

  // Image
  img: ({ src, alt, width, height, className = '', ...props }: ImageProps) => (
    <CustomImage
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={className}
      {...props}
    />
  ),

  // Custom components
  Callout: ({ children, title, ...props }: MDXComponentProps & {
    type?: 'info' | 'warning' | 'success' | 'tip'
    title?: string
  }) => (
    <div className="ink-callout" {...props}>
      {title && <p className="ink-callout-title">{title}</p>}
      <div>{children}</div>
    </div>
  ),

  ComicPanel: ({ children, caption, ...props }: MDXComponentProps & { caption?: string }) => (
    <div className="ink-comic-panel" {...props}>
      <div className="ink-comic-panel-frame">{children}</div>
      {caption && <p className="ink-comic-panel-caption">{caption}</p>}
    </div>
  ),
}
