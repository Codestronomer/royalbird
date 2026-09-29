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

type ViewMode = 'single' | 'double' | 'continuous';

interface ImageComicReaderProps {
  manifest: ReaderManifest;
  initialPage?: number;
  onClose?: () => void;
  onPageChange?: (page: number, percent: number) => void;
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
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const controlTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const zoomRef = useRef<ReactZoomPanPinchRef | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const suppressClickRef = useRef(false);

  const pageCount = pages.length || manifest.pageCount || 1;
  const readingProgress = pageCount > 0 ? (currentPage / pageCount) * 100 : 0;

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

  const isSpreadAt = useCallback((page: number) => pages[page - 1]?.isDoubleSpread === true, [pages]);

  const goToPage = useCallback(
    (page: number) => {
      const next = Math.max(1, Math.min(page, pageCount));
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
    const step = viewMode === 'double' ? (isSpreadAt(currentPage) ? 1 : 2) : 1;
    goToPage(currentPage + step);
  }, [currentPage, goToPage, viewMode, isSpreadAt]);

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
    resetControlTimeout,
    toggleControls,
  ]);

  // Update current page while scrolling in continuous mode.
  const handleScroll = useCallback(() => {
    if (viewMode !== 'continuous') return;
    const element = viewerRef.current;
    if (!element) return;

    const items = virtualizer.getVirtualItems();
    const center = element.scrollTop + element.clientHeight / 2;
    const visible = items.find((item) => center >= item.start && center < item.end);
    if (visible) {
      const page = visible.index + 1;
      setCurrentPage((prev) => (prev === page ? prev : page));
    }
  }, [viewMode, virtualizer]);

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
      <div className="ink-reader ink-reader-focus">
        <div>
          <p style={{ fontSize: '1.05rem', marginBottom: '.5rem' }}>
            This comic isn&apos;t ready to read yet.
          </p>
          <p className="ink-reader-sub" style={{ display: 'block', marginBottom: '1.5rem' }}>
            {manifest.comic.processingStatus === 'failed'
              ? 'Page processing failed. Please try again later.'
              : 'Pages are still being prepared. Check back shortly.'}
          </p>
          <button type="button" onClick={close} className="lab-btn lab-btn-accent">
            Close
          </button>
        </div>
      </div>
    );
  }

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
              <h1 className="ink-reader-title">{manifest.comic.title}</h1>
              {typeof manifest.comic.issueNumber === 'number' && (
                <span className="ink-reader-sub">Issue {manifest.comic.issueNumber}</span>
              )}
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
            <button
              type="button"
              onClick={isRtl ? goPrev : goNext}
              disabled={currentPage >= pageCount}
              aria-label="Next page"
              className="ink-reader-btn"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="ink-reader-group">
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

      {/* Viewer */}
      <div
        ref={viewerRef}
        className="ink-reader-canvas"
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {viewMode === 'continuous' ? (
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
                    <span
                      style={{
                        position: 'absolute',
                        inset: 0,
                        display: 'grid',
                        placeItems: 'center',
                        color: 'rgba(255,255,255,.5)',
                        fontSize: '.75rem',
                      }}
                    >
                      {page.pageNumber}
                    </span>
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
          <span style={{ width: `${readingProgress}%` }} />
        </div>
        <div className="ink-reader-progress-label">{Math.round(readingProgress)}% complete</div>
      </div>
    </div>
  );
}
