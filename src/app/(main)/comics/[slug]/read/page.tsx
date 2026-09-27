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
      <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
        <p className="text-lg text-slate-700 mb-6">{error}</p>
        <button
          onClick={close}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold"
        >
          Back to comics
        </button>
      </main>
    );
  }

  if (!manifest) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-400">Preparing your reader…</p>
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
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-black">
      <p className="text-white text-lg mb-2">This comic isn&apos;t ready to read yet.</p>
      <p className="text-gray-400 mb-6">
        {manifest.comic.processingStatus === 'failed'
          ? 'Page processing failed. Please try again later.'
          : 'Pages are still being prepared. Check back shortly.'}
      </p>
      <button onClick={close} className="px-6 py-3 rounded-full bg-blue-600 text-white font-bold">
        Back to comics
      </button>
    </main>
  );
}
