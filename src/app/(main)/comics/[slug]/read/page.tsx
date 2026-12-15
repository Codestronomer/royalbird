'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { api } from '~/lib/api';
import ImageComicReader from '~/components/comic/imageComicReader';
import PdfComicReader from '~/components/comic/comicReaderWrapper';
import ProcessingNotice from '~/components/comic/processingNotice';
import EndOfIssue from '~/components/rb/reader/end-of-issue';
import { readerProcessingState } from '~/lib/readerProcessing';
import { useReadingProgress } from '~/hooks/useReadingProgress';
import { useReaderManifestPolling, type ReaderPollSnapshot } from '~/hooks/useReaderManifestPolling';
import { formatIssueNo, formatIssueTitle } from '~/lib/editorial';
import type { ComicTitleDetail, ReaderManifest } from '~/types/comics';

function ReaderPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const searchParams = useSearchParams();
  const router = useRouter();

  const [manifest, setManifest] = useState<ReaderManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  // The series title and issue order, fetched once (§7.17).
  const [titleDetail, setTitleDetail] = useState<ComicTitleDetail | null>(null);

  const { initialPage: savedPage, saveProgress, saveComplete } = useReadingProgress(manifest?.comic.id);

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
      if (!hasManifest.current) setError('This issue could not be loaded.');
      return null;
    } catch {
      if (!hasManifest.current) setError('This issue could not be loaded.');
      return null;
    } finally {
      setLoaded(true);
    }
  }, [slug]);

  useEffect(() => {
    void fetchManifest();
  }, [fetchManifest]);

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;
    api
      .getComicTitle(slug)
      .then((response) => {
        if (!cancelled && response.success) setTitleDetail(response.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [slug]);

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

  const seriesTitle = titleDetail?.seriesTitle ?? manifest?.comic.seriesTitle ?? manifest?.comic.title;
  const issueNumber =
    manifest?.comic.issueNumber ?? titleDetail?.issues.find((issue) => issue.slug === slug)?.issueNumber;

  const issueLabel =
    seriesTitle && issueNumber != null ? formatIssueTitle(seriesTitle, issueNumber) : undefined;

  const nextIssue = useMemo(() => {
    if (!titleDetail || issueNumber == null) return undefined;
    const later = titleDetail.issues
      .filter((issue) => (issue.issueNumber ?? 0) > issueNumber)
      .sort((a, b) => (a.issueNumber ?? 0) - (b.issueNumber ?? 0));
    return later[0];
  }, [titleDetail, issueNumber]);

  // ?page=N is the explicit initial page and takes precedence over saved
  // progress; both are clamped once the page count is known.
  const requestedPage = useMemo(() => {
    const raw = Number(searchParams.get('page'));
    return Number.isInteger(raw) && raw >= 1 ? raw : null;
  }, [searchParams]);

  // First positive count wins: a manifest with zero rendered pages falls back to its declared count.
  const pageCount =
    [manifest?.pages.length, manifest?.pageCount, manifest?.comic.pageCount].find(
      (n): n is number => typeof n === 'number' && n > 0,
    ) ?? 0;
  const startPage = requestedPage ?? savedPage;
  const initialPage = pageCount > 0 ? Math.min(Math.max(1, startPage), pageCount) : 1;

  const close = () => router.push(`/comics/${slug}`);
  const retry = () => {
    restart();
    void fetchManifest();
  };

  const endScreen =
    seriesTitle && issueNumber != null ? (
      <EndOfIssue
        seriesTitle={seriesTitle}
        issueNumber={issueNumber}
        seriesSlug={slug}
        nextIssue={
          nextIssue
            ? {
                slug: nextIssue.slug,
                issueNumber: nextIssue.issueNumber,
                coverImage: nextIssue.coverImage,
              }
            : undefined
        }
      />
    ) : null;

  if (error || (loaded && !manifest)) {
    return (
      <main className="ink-reader-focus rb-reader-state rb-ground-night">
        <div className="rb-reader-state__inner">
          <p className="rb-display-m">This issue couldn&rsquo;t be loaded.</p>
          <p className="rb-body rb-muted">
            Check your connection and try again.
          </p>
          <div className="rb-reader-state__actions">
            <button type="button" onClick={retry} className="rb-btn rb-btn--primary">
              Try again
            </button>
            <button type="button" onClick={close} className="rb-btn rb-btn--secondary">
              Back to the issue
            </button>
            <Link href="/comics" className="rb-link rb-link--plain">
              Back to the comics
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!manifest) {
    return (
      <main className="ink-reader-focus rb-reader-state rb-ground-night">
        <p className="rb-label">Opening the issue&hellip;</p>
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
        onComplete={() => saveComplete(pageCount)}
        issueLabel={issueLabel}
        endScreen={endScreen}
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
          title: issueLabel ?? manifest.comic.title,
          issueNumber:
            manifest.comic.issueNumber !== undefined
              ? String(manifest.comic.issueNumber)
              : undefined,
        }}
      />
    );
  }

  // Preparing, failed or unavailable — the full-screen state (§7.17).
  return (
    <main className="ink-reader-focus rb-reader-state rb-ground-night">
      <div className="rb-reader-state__inner">
        {state.kind === 'unavailable' ? (
          <ProcessingNotice state={state} onRetry={retry} />
        ) : (
          <>
            {issueLabel && <p className="rb-label rb-num">{issueLabel}</p>}
            <ProcessingNotice state={state} onRetry={retry} />
          </>
        )}
        <div className="rb-reader-state__actions">
          <button type="button" onClick={close} className="rb-btn rb-btn--secondary">
            Back to the issue
          </button>
        </div>
      </div>
    </main>
  );
}

export default function ComicReadPage() {
  return (
    <Suspense fallback={null}>
      <ReaderPage />
    </Suspense>
  );
}
