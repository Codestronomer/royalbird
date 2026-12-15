'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface PlatesControlsProps {
  /** id of the scroll region rendered by the server component. */
  rowId: string;
  /** Number of plates in the scrolling row (the opener is plate 01 and is not counted here). */
  count: number;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * Previous / Next text buttons and the "03 / 08" counter for the plates row
 * (direction.md §7.9). The row itself is server-rendered; this island only
 * scrolls it by one plate and reads its scroll position (rAF-throttled).
 */
export default function PlatesControls({ rowId, count }: PlatesControlsProps) {
  const [index, setIndex] = useState(0);
  const frameRef = useRef<number | null>(null);

  const measure = useCallback(() => {
    const row = document.getElementById(rowId);
    if (!row) return;
    const max = row.scrollWidth - row.clientWidth;
    const next = max > 0 && count > 1 ? Math.round((row.scrollLeft / max) * (count - 1)) : 0;
    setIndex(Math.min(count - 1, Math.max(0, next)));
  }, [rowId, count]);

  useEffect(() => {
    const row = document.getElementById(rowId);
    if (!row) return;

    const onScroll = () => {
      if (frameRef.current !== null) return;
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = null;
        measure();
      });
    };

    measure();
    row.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      row.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
  }, [rowId, measure]);

  const scrollByPlate = (direction: 1 | -1) => {
    const row = document.getElementById(rowId);
    if (!row) return;
    const item = row.querySelector<HTMLElement>('.rb-plates__item');
    const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 24;
    const step = (item?.offsetWidth ?? row.clientWidth * 0.8) + gap;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollBy({ left: direction * step, behavior: reduce ? 'auto' : 'smooth' });
  };

  const atStart = index <= 0;
  const atEnd = index >= count - 1;
  // The opener is plate 01, so the first plate in the row is plate 02.
  const current = pad2(index + 2);
  const total = pad2(count + 1);

  return (
    <div className="rb-plates__controls">
      <button
        type="button"
        className="rb-plates__nav rb-ui"
        onClick={() => scrollByPlate(-1)}
        disabled={atStart}
        aria-controls={rowId}
      >
        Previous
      </button>
      <button
        type="button"
        className="rb-plates__nav rb-ui"
        onClick={() => scrollByPlate(1)}
        disabled={atEnd}
        aria-controls={rowId}
      >
        Next
      </button>
      <p className="rb-ui rb-num rb-plates__counter" aria-live="polite" aria-atomic="true">
        {current} / {total}
      </p>
    </div>
  );
}
