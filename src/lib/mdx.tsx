import type { MDXComponents } from 'mdx/types';
import { compileMDX } from 'next-mdx-remote/rsc';
import rehypeKatex from 'rehype-katex';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import type { BlogMetadata } from '~/types/blog';
import { mdxComponents } from './mdx-components';

/**
 * Server-only blog MDX pipeline.
 *
 * - `processBlogSource` pre-processes the raw markdown before rendering:
 *   it drops a leading H1 that repeats the post title (the page owns the H1),
 *   demotes any other body H1 to H2, and collects the H2 headings for the
 *   contents list (§7.12).
 * - `renderBlogContent` compiles and sanitizes the MDX. Heading ids are
 *   assigned after sanitizing (rehype-sanitize otherwise clobbers ids to
 *   `user-content-…`), using the same slugger as `processBlogSource`.
 *
 * This module imports `next-mdx-remote/rsc`; call it from Server Components only.
 */

export interface ArticleHeading {
  id: string;
  text: string;
}

export interface ProcessedBlogSource {
  source: string;
  /** H2 headings only, in document order. The contents list shows when there are ≥ 3. */
  headings: ArticleHeading[];
}

const FENCE_RE = /^\s*(```|~~~)/;
const ATX_RE = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?[ \t]*#*[ \t]*$/;

/** Strips inline markdown and tags from a heading so its plain text can be slugged. */
function stripInline(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Lower-case alphanumeric words, punctuation ignored: used to compare headings with the post title. */
function alphanumericTokens(value: string): string[] {
  return stripInline(value)
    .toLowerCase()
    .split(/\s+/)
    .map((word) => word.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
}

function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

/** Unique, URL-safe heading ids in document order (foo, foo-1, foo-2…). */
function createSlugger(): (text: string) => string {
  const seen = new Map<string, number>();
  return (text: string): string => {
    const base = slugify(text) || 'section';
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };
}

/**
 * Prepares a raw post body for rendering and for the contents list.
 * Never mutates stored content: only the string handed to the compiler changes.
 */
export function processBlogSource(raw: string, title: string): ProcessedBlogSource {
  const lines = (raw ?? '').replace(/\r\n?/g, '\n').split('\n');

  // Skip optional YAML frontmatter when looking for the first content line.
  let start = 0;
  if (lines[0]?.trim() === '---') {
    const end = lines.findIndex((line, index) => index > 0 && line.trim() === '---');
    if (end > 0) start = end + 1;
  }
  let first = start;
  while (first < lines.length && (lines[first] ?? '').trim() === '') first += 1;

  // Drop a leading H1 when it repeats the post title (a subtitle after it is allowed).
  const firstLine = lines[first] ?? '';
  const htmlH1 = /^\s*<h1[^>]*>(.*?)<\/h1>\s*$/i.exec(firstLine);
  const mdH1 = /^ {0,3}#[ \t]+(.*?)[ \t]*#*[ \t]*$/.exec(firstLine);
  const h1Text = htmlH1?.[1] ?? mdH1?.[1];
  if (h1Text !== undefined) {
    const titleTokens = alphanumericTokens(title);
    const h1Tokens = alphanumericTokens(h1Text);
    const matchesTitle =
      titleTokens.length > 0 && titleTokens.every((token, index) => h1Tokens[index] === token);
    if (matchesTitle) lines[first] = '';
  }

  // Demote any remaining body H1 to H2 and collect the H2 headings for contents.
  const slugger = createSlugger();
  const headings: ArticleHeading[] = [];
  let inFence = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? '';
    if (FENCE_RE.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;
    const match = ATX_RE.exec(line);
    if (!match) continue;
    let level = match[1]?.length ?? 0;
    const rawText = match[2] ?? '';
    if (level === 1) {
      level = 2;
      lines[i] = `## ${rawText}`.trimEnd();
    }
    const id = slugger(stripInline(rawText));
    if (level === 2) headings.push({ id, text: stripInline(rawText) });
  }

  return { source: lines.join('\n'), headings };
}

interface HastAttribute {
  type?: string;
  name?: string;
  value?: unknown;
}

interface HastNode {
  type?: string;
  tagName?: string;
  name?: string;
  value?: string;
  properties?: Record<string, unknown>;
  attributes?: HastAttribute[];
  children?: HastNode[];
  allowed?: boolean;
}

function hastText(node: HastNode): string {
  if (node.type === 'text') return node.value ?? '';
  if (!node.children) return '';
  return node.children.map(hastText).join('');
}

function walkHast(node: HastNode, fn: (node: HastNode) => void): void {
  fn(node);
  if (node.children) {
    for (const child of node.children) walkHast(child, fn);
  }
}

/** MDX components allowed in post bodies, with the only string props they may receive. */
const ALLOWED_JSX: Record<string, readonly string[]> = {
  Callout: ['title', 'type'],
  ComicPanel: ['caption'],
};

/**
 * Rehype plugin: sanitizes untrusted HTML (hast-util-sanitize) while keeping
 * the allowlisted MDX components — the sanitizer drops non-HTML nodes such as
 * `<Callout>` and `<ComicPanel>`. Those are lifted out before sanitizing, their
 * children are sanitized as a separate tree, and they are put back afterwards.
 * Unknown components are unwrapped (their sanitized children stay).
 */
function rehypeSanitizeBody() {
  const sanitize = rehypeSanitize() as unknown as (tree: HastNode) => HastNode;

  return (tree: HastNode): void => {
    const lifted: HastNode[] = [];

    const lift = (node: HastNode): void => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === 'mdxJsxFlowElement' || child.type === 'mdxJsxTextElement') {
          const index = lifted.push(child) - 1;
          return { type: 'text', value: `@@rb-jsx-${index}@@` };
        }
        lift(child);
        return child;
      });
    };
    lift(tree);

    sanitize(tree);

    const cleaned = lifted.map((jsx) => {
      const name = typeof jsx.name === 'string' ? jsx.name : '';
      const allowed = ALLOWED_JSX[name];
      const childrenTree: HastNode = { type: 'root', children: jsx.children ?? [] };
      sanitize(childrenTree);
      jsx.children = childrenTree.children ?? [];
      if (!allowed) {
        jsx.allowed = false;
        return jsx;
      }
      jsx.attributes = (jsx.attributes ?? []).filter(
        (attr) =>
          attr?.type === 'mdxJsxAttribute' &&
          typeof attr.name === 'string' &&
          allowed.includes(attr.name) &&
          typeof attr.value === 'string',
      );
      jsx.allowed = true;
      return jsx;
    });

    const restore = (node: HastNode): void => {
      if (!node.children) return;
      const next: HastNode[] = [];
      for (const child of node.children) {
        if (child.type === 'text' && child.value?.includes('@@rb-jsx-')) {
          const parts = child.value.split(/@@rb-jsx-(\d+)@@/g);
          parts.forEach((part, index) => {
            if (index % 2 === 0) {
              if (part) next.push({ type: 'text', value: part });
              return;
            }
            const jsx = cleaned[Number(part)];
            if (!jsx) return;
            if (jsx.allowed) next.push(jsx);
            else if (jsx.children) next.push(...jsx.children);
          });
        } else {
          restore(child);
          next.push(child);
        }
      }
      node.children = next;
    };
    restore(tree);
  };
}

/**
 * Rehype plugin: a paragraph that holds only an image becomes the image itself,
 * so the rendered <figure> is never nested inside <p> (invalid HTML).
 */
function rehypeUnwrapImageParagraphs() {
  return (tree: HastNode): void => {
    walkHast(tree, (node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type !== 'element' || child.tagName !== 'p' || !child.children) return child;
        const meaningful = child.children.filter(
          (grandchild) => !(grandchild.type === 'text' && (grandchild.value ?? '').trim() === ''),
        );
        const only = meaningful[0];
        return meaningful.length === 1 && only?.type === 'element' && only.tagName === 'img'
          ? only
          : child;
      });
    });
  };
}

/** Rehype plugin: gives every heading a stable id, using the same slugger as the contents list. */
function rehypeHeadingIds() {
  return (tree: HastNode): void => {
    const slugger = createSlugger();
    walkHast(tree, (node) => {
      if (node.type === 'element' && node.tagName && /^h[1-6]$/.test(node.tagName)) {
        node.properties = { ...(node.properties ?? {}), id: slugger(hastText(node)) };
      }
    });
  };
}

export async function renderBlogContent(source: string): Promise<React.ReactElement | string> {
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
          // Sanitize untrusted input first; KaTeX and our heading ids then add trusted markup.
          rehypePlugins: [
            rehypeSanitizeBody,
            rehypeUnwrapImageParagraphs,
            rehypeKatex,
            rehypeHeadingIds,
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
