import type { MDXComponents } from 'mdx/types';
import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeKatex from 'rehype-katex';
import rehypeSanitize from 'rehype-sanitize';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import type { BlogMetadata } from '~/types/blog';
import { mdxComponents } from './mdx-components';

/**
 * Server-only MDX renderer.
 *
 * This module imports `next-mdx-remote/rsc`, which must never be pulled into a
 * client bundle. Call it from Server Components only (e.g. the blog detail page).
 * The output is sanitized before rendering.
 */
export async function renderBlogContent(
  source: string
): Promise<React.ReactElement | string> {
  if (!source?.trim()) {
    return '';
  }

  try {
    const { content } = await compileMDX<BlogMetadata>({
      source,
      options: {
        parseFrontmatter: true,
        mdxOptions: {
          remarkPlugins: [remarkGfm],
          // Sanitize user HTML before KaTeX generates its own trusted markup.
          rehypePlugins: [
            rehypeSlug,
            [rehypeAutolinkHeadings, { behavior: 'wrap' }],
            rehypeSanitize,
            rehypeKatex,
          ],
        },
      },
      components: mdxComponents as MDXComponents,
    });

    return content;
  } catch (error) {
    console.error('Error parsing blog content:', error);
    return source;
  }
}
