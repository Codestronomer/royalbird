'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { api } from '~/lib/api';
import ImageComicReader from '~/components/comic/imageComicReader';
import PdfComicReader from '~/components/comic/comicReaderWrapper';
import ProcessingNotice from '~/components/comic/processingNotice';
import { readerProcessingState } from '~/lib/readerProcessing';
import { useReadingProgress } from '~/hooks/useReadingProgress';
import { useReaderManifestPolling, type ReaderPollSnapshot } from '~/hooks/useReaderManifestPolling';
import type { ReaderManifest } from '~/types/comics';

export default function ComicReadPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const router = useRouter();

  const [manifest, setManifest] = useState<ReaderManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const { initialPage, saveProgress } = useReadingProgress(manifest?.comic.id);

  // Once a manifest has loaded, a failed poll is not fatal: it counts towards
  // the stall cap in useReaderManifestPolling instead of ending the session.
  const hasManifest = useRef(false);

  const fetchManifest = useCallback(async (): Promise<ReaderPollSnapshot | null> => {
    if (!slug) return null;
    try {
      const response = await api.getReaderManifest(slug);
      if (response.success) {
        hasManifest.current = true;
        setManifest(response.data);
        return {
          status: response.data.comic.processingStatus,
          pagesTotal: response.data.pagesTotal ?? response.data.comic.pagesTotal,
          pagesProcessed: response.data.pagesProcessed ?? response.data.comic.pagesProcessed,
          pagesLoaded: response.data.pages.length,
        };
      }
      if (!hasManifest.current) setError('This comic could not be found.');
      return null;
    } catch {
      if (!hasManifest.current) setError('Failed to load the comic reader.');
      return null;
    } finally {
      setLoaded(true);
    }
  }, [slug]);

  useEffect(() => {
    void fetchManifest();
  }, [fetchManifest]);

  // Poll only while the manifest says we are still waiting on preparation.
  const shouldPoll = manifest != null &&
    readerProcessingState({
      status: manifest.comic.processingStatus,
      pagesTotal: manifest.pagesTotal ?? manifest.comic.pagesTotal,
      pagesProcessed: manifest.pagesProcessed ?? manifest.comic.pagesProcessed,
      pagesLoaded: manifest.pages.length,
      hasPdf: Boolean(manifest.comic.pdfUrl),
    }).kind === 'preparing';

  // Stream pages in while the comic is still being prepared; stop once stalled.
  const { stalled, restart } = useReaderManifestPolling(fetchManifest, {
    active: shouldPoll,
  });

  const state = readerProcessingState({
    status: manifest?.comic.processingStatus,
    pagesTotal: manifest?.pagesTotal ?? manifest?.comic.pagesTotal,
    pagesProcessed: manifest?.pagesProcessed ?? manifest?.comic.pagesProcessed,
    pagesLoaded: manifest?.pages.length ?? 0,
    hasPdf: Boolean(manifest?.comic.pdfUrl),
    stalled,
  });

  const close = () => router.push(`/comics/${slug}`);
  const retry = () => {
    restart();
    void fetchManifest();
  };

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
          {loaded ? (
            <p style={{ fontSize: '1.05rem', marginBottom: '1.5rem' }}>
              This comic could not be found.
            </p>
          ) : (
            <>
              <Loader2 className="ink-spin" style={{ width: 28, height: 28, margin: '0 auto .75rem' }} />
              <p className="ink-reader-sub">Preparing your reader…</p>
            </>
          )}
          {loaded && (
            <button onClick={close} className="lab-btn lab-btn-accent">
              Back to comics
            </button>
          )}
        </div>
      </main>
    );
  }

  // Image-first: rendered pages take precedence and stream in as they finish.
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

  // Completed with no image pages: fall back to the embedded PDF reader.
  if (manifest.comic.processingStatus === 'completed' && manifest.comic.pdfUrl) {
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
        <ProcessingNotice state={state} onRetry={retry} />
        <button onClick={close} className="lab-btn lab-btn-ghost" style={{ marginTop: '1.25rem' }}>
          Back to the comic
        </button>
      </div>
    </main>
  );
}
