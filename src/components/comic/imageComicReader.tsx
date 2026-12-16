'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  TransformWrapper,
  TransformComponent,
  type ReactZoomPanPinchRef,
} from 'react-zoom-pan-pinch';
import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  X,
  Grid,
  BookOpen,
  Columns,
  Menu,
  Lock,
} from 'lucide-react';
import type { ReaderManifest, ReaderPage } from '~/types/comics';
import { formatIssueTitle } from '~/lib/editorial';
import ShortcutsHelp from '~/components/rb/reader/shortcuts-help';

type ViewMode = 'single' | 'double' | 'continuous';

interface ImageComicReaderProps {
  manifest: ReaderManifest;
  initialPage?: number;
  onClose?: () => void;
  onPageChange?: (page: number, percent: number) => void;
  /** Called once when the end-of-issue screen is first reached. */
  onComplete?: () => void;
  /** "Breach — No. 01" from the titles API; falls back to manifest fields. */
  issueLabel?: string;
  /** The end-of-issue screen, rendered after the last page. */
  endScreen?: React.ReactNode;
}

const CONTROL_HIDE_DELAY = 3000;
const PREFETCH_COUNT = 2;
const SWIPE_THRESHOLD = 45;

const srcSetFor = (page: ReaderPage): string | undefined => {
  const entries: string[] = [];
  if (page.medium) entries.push(`${page.medium} 900w`);
  if (page.high) entries.push(`${page.high} 1600w`);
  if (page.high2x) entries.push(`${page.high2x} 3200w`);
  return entries.length > 0 ? entries.join(', ') : undefined;
};

export default function ImageComicReader({
  manifest,
  initialPage = 1,
  onClose,
  onPageChange,
  onComplete,
  issueLabel,
  endScreen,
}: ImageComicReaderProps) {
  const pages = manifest.pages;
  const isRtl = manifest.comic.readingDirection === 'rtl';
  const aspect = useMemo(() => {
    const first = pages[0];
    if (first?.width && first?.height) return first.height / first.width;
    return 1.5;
  }, [pages]);

  const [viewMode, setViewMode] = useState<ViewMode>('single');
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [showControls, setShowControls] = useState(true);
  const [showThumbnails, setShowThumbnails] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  // Reached the end-of-issue screen (paged: via next from the last page;
  // continuous: scrolled past the last page).
  const [atEnd, setAtEnd] = useState(false);
  // The end-of-issue arrival plays on arrival. Toggling the view mode across the end screen
  // (paged <-> continuous) remounts the screen, so once the arrival has played the wrapper is
  // marked `data-eoi-played` and a remount stays still. Set when the arrival's own animation
  // ends (not on entering, which would mark the very first mount); cleared when the reader
  // moves to another page, so a later arrival plays again.
  const [endArrived, setEndArrived] = useState(false);
  const completedRef = useRef(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const endFlowRef = useRef<HTMLDivElement>(null);
  const controlTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zoomRef = useRef<ReactZoomPanPinchRef | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const pageCount = pages.length || manifest.pageCount || 1;
  const readingProgress = pageCount > 0 ? (currentPage / pageCount) * 100 : 0;

  const title =
    issueLabel ??
    (manifest.comic.seriesTitle && typeof manifest.comic.issueNumber === 'number'
      ? formatIssueTitle(manifest.comic.seriesTitle, manifest.comic.issueNumber)
      : manifest.comic.title);

  const scheduleHide = useCallback(() => {
    if (controlTimeoutRef.current) clearTimeout(controlTimeoutRef.current);
    controlTimeoutRef.current = setTimeout(() => setShowControls(false), CONTROL_HIDE_DELAY);
  }, []);

  const resetControlTimeout = useCallback(() => {
    setShowControls(true);
    scheduleHide();
  }, [scheduleHide]);

  const toggleControls = useCallback(() => {
    setShowControls((prev) => {
      const next = !prev;
      if (controlTimeoutRef.current) clearTimeout(controlTimeoutRef.current);
      if (next) controlTimeoutRef.current = setTimeout(() => setShowControls(false), CONTROL_HIDE_DELAY);
      return next;
    });
  }, []);

  // Track width for virtualization/estimation.
  useEffect(() => {
    const element = viewerRef.current;
    if (!element) return;
    const update = () => setContainerWidth(element.clientWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    resetControlTimeout();
    return () => {
      if (controlTimeoutRef.current) clearTimeout(controlTimeoutRef.current);
    };
  }, [resetControlTimeout]);

  // Notify parent of page changes.
  useEffect(() => {
    onPageChange?.(currentPage, readingProgress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  // Prefetch upcoming pages.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    for (let i = 1; i <= PREFETCH_COUNT; i++) {
      const next = pages[currentPage - 1 + i];
      const url = next?.medium ?? next?.high;
      if (url) {
        const img = new Image();
        img.src = url;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, pages]);

  // Continuous mode virtualization.
  const virtualizer = useVirtualizer({
    count: pages.length,
    getScrollElement: () => viewerRef.current,
    estimateSize: () => (containerWidth || 1000) * aspect + 16,
    overscan: 2,
    enabled: viewMode === 'continuous',
  });

  // Resume saved progress in continuous mode by scrolling to the start page.
  useEffect(() => {
    if (viewMode !== 'continuous' || initialPage <= 1) return;
    virtualizer.scrollToIndex(initialPage - 1, { align: 'start' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isSpreadAt = useCallback((page: number) => pages[page - 1]?.isDoubleSpread === true, [pages]);

  const enterEnd = useCallback(() => {
    setAtEnd(true);
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }
  }, [onComplete]);

  // Mark the arrival as played only when its last piece has finished (the 480ms lead is the
  // longest; under reduced motion every piece is a 160ms fade). Marking on the first ending
  // animation would cancel the rest mid-flight by dropping `:not([data-eoi-played])`.
  const handleEndArrivalEnd = useCallback((event: React.AnimationEvent<HTMLDivElement>) => {
    if (!event.animationName.startsWith('rb-eoi-')) return;
    const root = event.currentTarget.querySelector('.rb-eoi');
    if (!root) return;
    const stillPlaying = [...root.querySelectorAll('*')].some((el) =>
      el
        .getAnimations()
        .some(
          (a) =>
            (a as CSSAnimation).animationName?.startsWith('rb-eoi-') &&
            a.playState !== 'finished' &&
            a.playState !== 'idle',
        ),
    );
    if (!stillPlaying) setEndArrived(true);
  }, []);

  const goToPage = useCallback(
    (page: number) => {
      const next = Math.max(1, Math.min(page, pageCount));
      setAtEnd(false);
      setEndArrived(false);
      setCurrentPage(next);
      resetControlTimeout();
      if (viewMode === 'continuous') {
        virtualizer.scrollToIndex(next - 1, { align: 'start' });
      }
    },
    [pageCount, viewMode, resetControlTimeout, virtualizer]
  );

  const goPrev = useCallback(() => {
    const step = viewMode === 'double' ? (isSpreadAt(currentPage - 1) ? 1 : 2) : 1;
    goToPage(currentPage - step);
  }, [currentPage, goToPage, viewMode, isSpreadAt]);

  const goNext = useCallback(() => {
    // From the last page, "next" opens the end-of-issue screen.
    if (currentPage >= pageCount) {
      if (endScreen) enterEnd();
      return;
    }
    const step = viewMode === 'double' ? (isSpreadAt(currentPage) ? 1 : 2) : 1;
    goToPage(currentPage + step);
  }, [currentPage, goToPage, viewMode, isSpreadAt, pageCount, endScreen, enterEnd]);

  const cycleViewMode = useCallback(() => {
    setViewMode((prev) => (prev === 'single' ? 'double' : prev === 'double' ? 'continuous' : 'single'));
    resetControlTimeout();
  }, [resetControlTimeout]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (error) {
      console.error('Fullscreen error:', error);
    }
  }, []);

  // Keyboard navigation.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      // While the shortcuts dialog is open it owns the keyboard.
      if (showHelp) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setShowHelp(false);
        }
        return;
      }
      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          if (isRtl) goNext();
          else goPrev();
          break;
        case 'ArrowRight':
        case 'ArrowDown':
        case ' ':
          e.preventDefault();
          if (isRtl) goPrev();
          else goNext();
          break;
        case 'Home':
          e.preventDefault();
          goToPage(1);
          break;
        case 'End':
          e.preventDefault();
          goToPage(pageCount);
          break;
        case 'f':
        case 'F':
          void toggleFullscreen();
          break;
        case 't':
        case 'T':
          cycleViewMode();
          break;
        case 'm':
        case 'M':
          setShowThumbnails((v) => !v);
          break;
        case 'c':
        case 'C':
          toggleControls();
          break;
        case '?':
          e.preventDefault();
          setShowHelp(true);
          break;
        case 'Escape':
          if (showThumbnails) setShowThumbnails(false);
          else if (isFullscreen) void toggleFullscreen();
          break;
      }
      resetControlTimeout();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    goPrev,
    goNext,
    goToPage,
    pageCount,
    isRtl,
    toggleFullscreen,
    cycleViewMode,
    showThumbnails,
    isFullscreen,
    showHelp,
    resetControlTimeout,
    toggleControls,
  ]);

  // Update current page while scrolling in continuous mode.
  const handleScroll = useCallback(() => {
    if (viewMode !== 'continuous') return;
    const element = viewerRef.current;
    if (!element) return;

    // The end-of-issue block sits after the last page; reaching it completes
    // the issue. Test against the block's real position so image-load reflow
    // cannot flip the state while the screen is on view.
    if (endScreen) {
      const endBlock = endFlowRef.current;
      const canvasBottom = element.getBoundingClientRect().bottom;
      const reached = endBlock
        ? endBlock.getBoundingClientRect().top < canvasBottom - 40
        : element.scrollHeight - (element.scrollTop + element.clientHeight) < 40;
      if (reached) enterEnd();
      else if (atEnd) setAtEnd(false);
    }

    const items = virtualizer.getVirtualItems();
    const center = element.scrollTop + element.clientHeight / 2;
    const visible = items.find((item) => center >= item.start && center < item.end);
    if (visible) {
      const page = visible.index + 1;
      setCurrentPage((prev) => (prev === page ? prev : page));
    }
  }, [viewMode, virtualizer, endScreen, enterEnd, atEnd]);

  // Touch: horizontal swipe navigates, a tap toggles the controls.
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      const touch = e.changedTouches[0];
      if (!start || !touch) return;

      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (absX > SWIPE_THRESHOLD && absX > absY) {
        if (viewMode !== 'continuous') {
          suppressClickRef.current = true;
          window.setTimeout(() => (suppressClickRef.current = false), 400);
          if (dx < 0) {
            if (isRtl) goPrev();
            else goNext();
          } else if (isRtl) {
            goNext();
          } else {
            goPrev();
          }
        }
      } else if (absX < 12 && absY < 12) {
        suppressClickRef.current = true;
        window.setTimeout(() => (suppressClickRef.current = false), 400);
        toggleControls();
      }
    },
    [viewMode, isRtl, goPrev, goNext, toggleControls]
  );

  const handleZone = useCallback(
    (direction: 'prev' | 'next') => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        return;
      }
      if (direction === 'prev') goPrev();
      else goNext();
    },
    [goPrev, goNext]
  );

  const close = useCallback(() => {
    if (onClose) onClose();
    else if (manifest.comic.slug) window.location.href = `/comics/${manifest.comic.slug}`;
  }, [onClose, manifest.comic.slug]);

  const pagedPages = useMemo(() => {
    if (viewMode === 'single') return [pages[currentPage - 1]].filter(Boolean) as ReaderPage[];
    const first = pages[currentPage - 1];
    if (!first) return [];
    if (first.isDoubleSpread) return [first];
    const second = pages[currentPage];
    const pair = [first, second].filter(Boolean) as ReaderPage[];
    return isRtl ? [...pair].reverse() : pair;
  }, [viewMode, pages, currentPage, isRtl]);

  if (pages.length === 0) {
    return (
      <main className="ink-reader-focus rb-reader-state rb-ground-night">
        <div className="rb-reader-state__inner">
          <p className="rb-display-m">This issue isn&rsquo;t ready to read yet.</p>
          <p className="rb-body rb-muted">
            {manifest.comic.processingStatus === 'failed'
              ? 'Page processing failed. Please try again later.'
              : 'Its pages are still being prepared. Please check back soon.'}
          </p>
          <div className="rb-reader-state__actions">
            <button type="button" onClick={close} className="rb-btn rb-btn--secondary">
              Back to the issue
            </button>
          </div>
        </div>
      </main>
    );
  }

  const showPagedEnd = viewMode !== 'continuous' && atEnd && endScreen != null;

  return (
    <div
      ref={containerRef}
      className={`ink-reader${showControls ? '' : ' is-hidden-cursor'}`}
      onMouseMove={resetControlTimeout}
    >
      {/* Top bar */}
      <div className={`ink-reader-bar${showControls ? '' : ' is-hidden'}`}>
        <div className="ink-reader-bar-inner">
          <div className="ink-reader-group" style={{ minWidth: 0 }}>
            <button type="button" onClick={close} aria-label="Close reader" className="ink-reader-btn">
              <X size={18} />
            </button>
            <div style={{ minWidth: 0 }} className="hidden sm:block">
              <h1 className="ink-reader-title">{title}</h1>
              <span className="ink-reader-sub">Royal Bird</span>
            </div>
          </div>

          <div className="ink-reader-group">
            <button
              type="button"
              onClick={isRtl ? goNext : goPrev}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              className="ink-reader-btn"
            >
              <ChevronLeft size={18} />
            </button>
            {atEnd ? (
              <span className="rb-reader-end-flag rb-num">End</span>
            ) : (
              <div className="ink-reader-pager">
                <input
                  type="number"
                  value={currentPage}
                  min={1}
                  max={pageCount}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === '') return;
                    goToPage(parseInt(value, 10) || 1);
                  }}
                  aria-label="Page number"
                />
                <span>/ {pageCount}</span>
              </div>
            )}
            <button
              type="button"
              onClick={isRtl ? goPrev : goNext}
              disabled={currentPage >= pageCount && endScreen == null}
              aria-label="Next page"
              className="ink-reader-btn"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="ink-reader-group">
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              aria-haspopup="dialog"
              className="rb-reader-keys"
            >
              Keys
            </button>
            {viewMode !== 'continuous' && (
              <>
                <button
                  type="button"
                  onClick={() => zoomRef.current?.zoomOut()}
                  aria-label="Zoom out"
                  className="ink-reader-btn ink-reader-zoom"
                >
                  <ZoomOut size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => zoomRef.current?.zoomIn()}
                  aria-label="Zoom in"
                  className="ink-reader-btn ink-reader-zoom"
                >
                  <ZoomIn size={18} />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={cycleViewMode}
              aria-label={`View mode: ${viewMode}`}
              className="ink-reader-btn"
            >
              {viewMode === 'single' && <BookOpen size={18} />}
              {viewMode === 'double' && <Columns size={18} />}
              {viewMode === 'continuous' && <Menu size={18} />}
            </button>
            <button
              type="button"
              onClick={() => setShowThumbnails((v) => !v)}
              aria-label="Thumbnails"
              aria-pressed={showThumbnails}
              className={`ink-reader-btn${showThumbnails ? ' is-on' : ''}`}
            >
              <Grid size={18} />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label="Fullscreen"
              className="ink-reader-btn"
            >
              {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Paywall banner */}
      {manifest.locked && (
        <div className="ink-reader-lock">
          <Lock size={16} />
          Preview only — purchase to read all {manifest.comic.pageCount} pages.
          {typeof manifest.comic.price === 'number' && (
            <strong>
              {manifest.comic.currency ?? 'USD'} {manifest.comic.price}
            </strong>
          )}
        </div>
      )}

      {/* Viewer, or the end-of-issue screen once the reader has run out */}
      {showPagedEnd ? (
        <div
          className="rb-eoi-wrap"
          data-eoi-played={endArrived ? '' : undefined}
          onAnimationEnd={handleEndArrivalEnd}
        >
          {endScreen}
        </div>
      ) : (
        <>
          <div
            ref={viewerRef}
            className="ink-reader-canvas"
            onScroll={handleScroll}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {viewMode === 'continuous' ? (
              <>
                <div style={{ height: virtualizer.getTotalSize(), position: 'relative', width: '100%' }}>
                  {virtualizer.getVirtualItems().map((item) => {
                    const page = pages[item.index];
                    if (!page) return null;
                    return (
                      <div
                        key={page.pageNumber}
                        data-index={item.index}
                        ref={virtualizer.measureElement}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          transform: `translateY(${item.start}px)`,
                          paddingBottom: 16,
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={page.high ?? page.medium ?? page.thumb}
                          srcSet={srcSetFor(page)}
                          sizes="(max-width: 1024px) 100vw, 1000px"
                          alt={page.altText ?? `Page ${page.pageNumber}`}
                          loading={Math.abs(item.index - (currentPage - 1)) <= 1 ? 'eager' : 'lazy'}
                          decoding="async"
                          style={{ margin: '0 auto', maxWidth: 1000, width: '95%', height: 'auto', display: 'block' }}
                        />
                      </div>
                    );
                  })}
                </div>
                {endScreen != null && (
                  <div
                    className="rb-eoi-flow"
                    ref={endFlowRef}
                    data-eoi-played={endArrived ? '' : undefined}
                    onAnimationEnd={handleEndArrivalEnd}
                  >
                    {endScreen}
                  </div>
                )}
              </>
            ) : (
              <TransformWrapper
                ref={zoomRef}
                minScale={1}
                maxScale={4}
                doubleClick={{ mode: 'reset' }}
                wheel={{ step: 0.1 }}
              >
                <TransformComponent
                  wrapperClass="!w-full !h-full"
                  contentClass="!w-full !h-full flex items-center justify-center"
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 8, padding: 16 }}>
                    {pagedPages.map((page) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        key={page.pageNumber}
                        src={page.high ?? page.medium ?? page.thumb}
                        srcSet={srcSetFor(page)}
                        sizes="(max-width: 1024px) 100vw, 50vw"
                        alt={page.altText ?? `Page ${page.pageNumber}`}
                        decoding="async"
                        style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                      />
                    ))}
                  </div>
                </TransformComponent>
              </TransformWrapper>
            )}
          </div>

          {/* Click zones for paged modes */}
          {viewMode !== 'continuous' && (
            <>
              <button
                type="button"
                aria-label="Previous page"
                onClick={() => handleZone('prev')}
                className="ink-reader-zone is-prev"
              />
              <button
                type="button"
                aria-label="Next page"
                onClick={() => handleZone('next')}
                className="ink-reader-zone is-next"
              />
            </>
          )}
        </>
      )}

      {/* Thumbnails */}
      {showThumbnails && (
        <div className="ink-reader-thumbs">
          <div style={{ padding: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span className="ink-reader-sub">Pages</span>
              <button
                type="button"
                onClick={() => setShowThumbnails(false)}
                aria-label="Close thumbnails"
                className="ink-reader-btn"
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {pages.map((page) => (
                <button
                  type="button"
                  key={page.pageNumber}
                  onClick={() => {
                    goToPage(page.pageNumber);
                    setShowThumbnails(false);
                  }}
                  className={`ink-reader-thumb${currentPage === page.pageNumber ? ' is-current' : ''}`}
                  aria-label={`Go to page ${page.pageNumber}`}
                  aria-current={currentPage === page.pageNumber}
                >
                  {page.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={page.thumb}
                      alt=""
                      loading="lazy"
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span className="ink-reader-thumb-num">{page.pageNumber}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bottom progress */}
      <div className={`ink-reader-bar is-bottom${showControls ? '' : ' is-hidden'}`}>
        <div className="ink-reader-progress">
          <span style={{ transform: `scaleX(${readingProgress / 100})` }} />
        </div>
        <div className="ink-reader-progress-label">{Math.round(readingProgress)}% complete</div>
      </div>

      {/* Keyboard shortcuts */}
      {showHelp && <ShortcutsHelp onClose={() => setShowHelp(false)} />}
    </div>
  );
}
