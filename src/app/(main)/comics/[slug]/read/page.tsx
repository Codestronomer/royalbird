'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { api } from '~/lib/api';
import ImageComicReader from '~/components/comic/imageComicReader';
import PdfComicReader from '~/components/comic/comicReaderWrapper';
import { useReadingProgress } from '~/hooks/useReadingProgress';
import type { ReaderManifest } from '~/types/comics';

export default function ComicReadPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const router = useRouter();

  const [manifest, setManifest] = useState<ReaderManifest | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { initialPage, saveProgress } = useReadingProgress(manifest?.comic.id);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    api
      .getReaderManifest(slug)
      .then((response) => {
        if (cancelled) return;
        if (response.success) setManifest(response.data);
        else setError('This comic could not be found.');
      })
      .catch(() => {
        if (!cancelled) setError('Failed to load the comic reader.');
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const close = () => router.push(`/comics/${slug}`);

  if (error) {
    return (
      <main className="ink-reader-focus">
        <div>
          <p style={{ fontSize: '1.05rem', marginBottom: '1.5rem' }}>{error}</p>
          <button onClick={close} className="lab-btn lab-btn-accent">
            Back to comics
          </button>
        </div>
      </main>
    );
  }

  if (!manifest) {
    return (
      <main className="ink-reader-focus">
        <div style={{ textAlign: 'center' }}>
          <Loader2 className="ink-spin" style={{ width: 28, height: 28, margin: '0 auto .75rem' }} />
          <p className="ink-reader-sub">Preparing your reader…</p>
        </div>
      </main>
    );
  }

  // Image-first: rendered pages take precedence over the PDF fallback.
  if (manifest.pages.length > 0) {
    return (
      <ImageComicReader
        manifest={manifest}
        initialPage={initialPage}
        onClose={close}
        onPageChange={(page, percent) => saveProgress(page, percent)}
      />
    );
  }

  if (manifest.comic.pdfUrl) {
    return (
      <PdfComicReader
        pdfUrl={manifest.comic.pdfUrl}
        comic={{
          id: manifest.comic.id,
          slug,
          title: manifest.comic.title,
          issueNumber:
            manifest.comic.issueNumber !== undefined
              ? String(manifest.comic.issueNumber)
              : undefined,
        }}
      />
    );
  }

  return (
    <main className="ink-reader-focus">
      <div>
        <p style={{ fontSize: '1.05rem', marginBottom: '.5rem' }}>
          This comic isn&apos;t ready to read yet.
        </p>
        <p className="ink-reader-sub" style={{ display: 'block', marginBottom: '1.5rem' }}>
          {manifest.comic.processingStatus === 'failed'
            ? 'Page processing failed. Please try again later.'
            : 'Pages are still being prepared. Check back shortly.'}
        </p>
        <button onClick={close} className="lab-btn lab-btn-accent">
          Back to comics
        </button>
      </div>
    </main>
  );
}
