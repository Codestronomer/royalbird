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

  const pageCount = pages.length || manifest.pageCount || 1;
  const readingProgress = pageCount > 0 ? (currentPage / pageCount) * 100 : 0;

  const resetControlTimeout = useCallback(() => {
    setShowControls(true);
    if (controlTimeoutRef.current) clearTimeout(controlTimeoutRef.current);
    controlTimeoutRef.current = setTimeout(() => setShowControls(false), CONTROL_HIDE_DELAY);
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
    goToPage(currentPage - (viewMode === 'double' ? 2 : 1));
  }, [currentPage, goToPage, viewMode]);

  const goNext = useCallback(() => {
    goToPage(currentPage + (viewMode === 'double' ? 2 : 1));
  }, [currentPage, goToPage, viewMode]);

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
        case 'Escape':
          if (showThumbnails) setShowThumbnails(false);
          else if (isFullscreen) void toggleFullscreen();
          break;
      }
      resetControlTimeout();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goPrev, goNext, goToPage, pageCount, isRtl, toggleFullscreen, cycleViewMode, showThumbnails, isFullscreen, resetControlTimeout]);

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

  const close = useCallback(() => {
    if (onClose) onClose();
    else if (manifest.comic.slug) window.location.href = `/comics/${manifest.comic.slug}`;
  }, [onClose, manifest.comic.slug]);

  const pagedPages = useMemo(() => {
    if (viewMode === 'single') return [pages[currentPage - 1]].filter(Boolean) as ReaderPage[];
    const first = pages[currentPage - 1];
    const second = pages[currentPage];
    const pair = [first, second].filter(Boolean) as ReaderPage[];
    return isRtl ? [...pair].reverse() : pair;
  }, [viewMode, pages, currentPage, isRtl]);

  if (pages.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center text-center p-8">
        <div>
          <p className="text-white text-lg mb-2">This comic isn&apos;t ready to read yet.</p>
          <p className="text-gray-400 mb-6">
            {manifest.comic.processingStatus === 'failed'
              ? 'Page processing failed. Please try again later.'
              : 'Pages are still being prepared. Check back shortly.'}
          </p>
          <button onClick={close} className="px-6 py-2 bg-blue-600 text-white rounded-lg">
            Close
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black flex flex-col select-none"
      onMouseMove={resetControlTimeout}
    >
      {/* Top bar */}
      <div
        className={`controls-overlay bg-gradient-to-b from-black/95 to-transparent transition-all duration-300 px-3 py-2 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-2 max-w-7xl mx-auto">
          <div className="flex items-center gap-3 min-w-0">
            <button onClick={close} aria-label="Close" className="p-2 text-gray-300 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            <div className="min-w-0 hidden sm:block">
              <h1 className="text-white font-semibold truncate">
                {manifest.comic.title}
              </h1>
              {typeof manifest.comic.issueNumber === 'number' && (
                <p className="text-gray-400 text-xs">Issue #{manifest.comic.issueNumber}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={isRtl ? goNext : goPrev}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              className="p-2 text-white disabled:opacity-30 hover:bg-gray-800/50 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-1 bg-gray-900/60 rounded-lg px-2 py-1">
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
                className="w-10 bg-transparent text-white text-center text-sm focus:outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-gray-400 text-sm">/ {pageCount}</span>
            </div>
            <button
              onClick={isRtl ? goPrev : goNext}
              disabled={currentPage >= pageCount}
              aria-label="Next page"
              className="p-2 text-white disabled:opacity-30 hover:bg-gray-800/50 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            {viewMode !== 'continuous' && (
              <>
                <button
                  onClick={() => zoomRef.current?.zoomOut()}
                  aria-label="Zoom out"
                  className="p-2 text-gray-300 hover:text-white"
                >
                  <ZoomOut className="w-5 h-5" />
                </button>
                <button
                  onClick={() => zoomRef.current?.zoomIn()}
                  aria-label="Zoom in"
                  className="p-2 text-gray-300 hover:text-white"
                >
                  <ZoomIn className="w-5 h-5" />
                </button>
              </>
            )}
            <button
              onClick={cycleViewMode}
              aria-label="View mode"
              className="p-2 text-gray-300 hover:text-white"
            >
              {viewMode === 'single' && <BookOpen className="w-5 h-5" />}
              {viewMode === 'double' && <Columns className="w-5 h-5" />}
              {viewMode === 'continuous' && <Menu className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setShowThumbnails((v) => !v)}
              aria-label="Thumbnails"
              className={`p-2 rounded-lg ${showThumbnails ? 'text-blue-500' : 'text-gray-300 hover:text-white'}`}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={toggleFullscreen}
              aria-label="Fullscreen"
              className="p-2 text-gray-300 hover:text-white"
            >
              {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Paywall banner */}
      {manifest.locked && (
        <div className="bg-amber-500/90 text-black text-sm px-4 py-2 flex items-center justify-center gap-2">
          <Lock className="w-4 h-4" />
          Preview only — purchase to read all {manifest.comic.pageCount} pages.
          {typeof manifest.comic.price === 'number' && (
            <span className="font-bold">
              {manifest.comic.currency ?? 'USD'} {manifest.comic.price}
            </span>
          )}
        </div>
      )}

      {/* Viewer */}
      <div
        ref={viewerRef}
        className="flex-1 overflow-auto bg-gray-950"
        onScroll={handleScroll}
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
                    className="mx-auto max-w-[1000px] w-[95%] h-auto"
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
              <div className={`flex items-center justify-center h-full gap-2 p-4 ${viewMode === 'double' ? '' : ''}`}>
                {pagedPages.map((page) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={page.pageNumber}
                    src={page.high ?? page.medium ?? page.thumb}
                    srcSet={srcSetFor(page)}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    alt={page.altText ?? `Page ${page.pageNumber}`}
                    decoding="async"
                    className="max-h-full max-w-full object-contain shadow-2xl"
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
            aria-label="Previous page"
            onClick={isRtl ? goNext : goPrev}
            className="absolute left-0 top-0 bottom-0 w-1/5 cursor-w-resize focus:outline-none"
          />
          <button
            aria-label="Next page"
            onClick={isRtl ? goPrev : goNext}
            className="absolute right-0 top-0 bottom-0 w-1/5 cursor-e-resize focus:outline-none"
          />
        </>
      )}

      {/* Thumbnails */}
      {showThumbnails && (
        <div className="absolute left-0 top-0 bottom-0 w-52 sm:w-64 bg-black/95 border-r border-gray-800 overflow-y-auto z-50">
          <div className="p-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold text-sm">Pages</h3>
              <button onClick={() => setShowThumbnails(false)} aria-label="Close thumbnails">
                <X className="w-4 h-4 text-gray-400" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {pages.map((page) => (
                <button
                  key={page.pageNumber}
                  onClick={() => {
                    goToPage(page.pageNumber);
                    setShowThumbnails(false);
                  }}
                  className={`relative aspect-[3/4] rounded overflow-hidden border-2 bg-gray-800 ${
                    currentPage === page.pageNumber ? 'border-blue-500' : 'border-transparent'
                  }`}
                  aria-label={`Go to page ${page.pageNumber}`}
                >
                  {page.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={page.thumb} alt="" className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs">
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
      <div
        className={`controls-overlay transition-all duration-300 ${
          showControls ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="h-1 w-full bg-gray-800/60">
          <div className="h-full bg-blue-600 transition-all" style={{ width: `${readingProgress}%` }} />
        </div>
        <div className="bg-black/90 px-4 py-2 text-center text-xs text-gray-400">
          {Math.round(readingProgress)}% complete
        </div>
      </div>
    </div>
  );
}
