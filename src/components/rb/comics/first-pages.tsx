'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CoverImage from '~/components/comic/coverImage';
import { api } from '~/lib/api';
import type { ReaderPage } from '~/types/comics';

interface FirstPagesProps {
  slug: string;
  /** Issue title, e.g. "Breach — No. 01", used in image alt text. */
  title: string;
}

const PREVIEW_COUNT = 4;
const DEFAULT_RATIO = '663 / 1025';

/**
 * The first four pages of the issue from the reader manifest (§8.3).
 * Renders nothing while loading or when the manifest has no pages yet.
 */
export default function FirstPages({ slug, title }: FirstPagesProps) {
  const [loaded, setLoaded] = useState<{ slug: string; pages: ReaderPage[] } | null>(null);

  useEffect(() => {
    let cancelled = false;
    api
      .getReaderManifest(slug)
      .then((res) => {
        if (cancelled || !res.success || !Array.isArray(res.data.pages)) return;
        setLoaded({ slug, pages: res.data.pages.slice(0, PREVIEW_COUNT) });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Ignore pages fetched for a previous issue while the next one loads.
  const pages = loaded?.slug === slug ? loaded.pages : [];
  if (pages.length === 0) return null;

  return (
    <section className="rb-cols rb-issue-sub rb-first-pages" aria-labelledby="first-pages-title">
      <h2 id="first-pages-title" data-reveal="fade" className="rb-label rb-issue-sub__label">
        First pages
      </h2>
      <ol className="rb-first-pages__list rb-issue-sub__body" role="list" data-reveal-stagger="" data-reveal-size="s">
        {pages.map((page, index) => {
          const number = page.pageNumber ?? index + 1;
          const src = page.thumb ?? page.medium;
          const ratio = page.width && page.height ? `${page.width} / ${page.height}` : DEFAULT_RATIO;
          return (
            <li key={number} className="rb-first-pages__item">
              <Link href={`/comics/${slug}/read?page=${number}`} className="rb-first-pages__link">
                <span className="rb-first-pages__frame" style={{ aspectRatio: ratio }}>
                  <CoverImage
                    src={src}
                    alt={page.altText?.trim() ? page.altText : `Page ${number} of ${title}`}
                    fallbackTitle={`Page ${number}`}
                    fill
                    sizes="(max-width: 599px) 44vw, (max-width: 899px) 22vw, (max-width: 1100px) 165px, 220px"
                    quality={75}
                  />
                </span>
                <span className="rb-label rb-num rb-first-pages__no">Page {String(number).padStart(2, '0')}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
