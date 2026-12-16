'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface PlatesControlsProps {
  /** id of the scroll region rendered by the server component. */
  rowId: string;
  /** Number of plates in the scrolling row (the ensemble poster is plate 01, the first slide). */
  count: number;
}

const pad2 = (n: number) => String(n).padStart(2, '0');

/**
 * Previous / Next text buttons and the "03 / 08" counter for the plates row
 * (direction.md §7.9). The row itself is server-rendered; this island only
 * scrolls it by one plate (buttons, and ArrowLeft / ArrowRight on the focused
 * row) and reads which plate is nearest its snap line (rAF-throttled).
 */
export default function PlatesControls({ rowId, count }: PlatesControlsProps) {
  const [index, setIndex] = useState(0);
  const frameRef = useRef<number | null>(null);

  const measure = useCallback(() => {
    const row = document.getElementById(rowId);
    if (!row) return;
    const items = Array.from(row.querySelectorAll<HTMLElement>('.rb-plates__item'));
    if (items.length === 0) {
      setIndex(0);
      return;
    }
    // The item whose snap line (its inline start minus the row's scroll padding) is nearest the
    // current scroll. Works for any item width and for the last plate, which stops at the row end.
    const rowLeft = row.getBoundingClientRect().left;
    const pad = Number.parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
    let nearest = 0;
    let best = Infinity;
    items.forEach((item, position) => {
      const snapLeft = item.getBoundingClientRect().left - rowLeft + row.scrollLeft - pad;
      const distance = Math.abs(snapLeft - row.scrollLeft);
      if (distance < best) {
        best = distance;
        nearest = position;
      }
    });
    setIndex(Math.min(count - 1, Math.max(0, nearest)));
  }, [rowId, count]);

  const scrollByPlate = useCallback(
    (direction: 1 | -1) => {
      const row = document.getElementById(rowId);
      if (!row) return;
      const item = row.querySelector<HTMLElement>('.rb-plates__item');
      const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 24;
      const step = (item?.offsetWidth ?? row.clientWidth * 0.8) + gap;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      row.scrollBy({ left: direction * step, behavior: reduce ? 'auto' : 'smooth' });
    },
    [rowId],
  );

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

    // Arrow keys on the focused region step one plate, the same smooth scroll as the buttons.
    // Native arrow scrolling is only a few dozen pixels, which mandatory snap pulls straight back.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target !== row || event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      scrollByPlate(event.key === 'ArrowRight' ? 1 : -1);
    };

    measure();
    row.addEventListener('scroll', onScroll, { passive: true });
    row.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onScroll);
    return () => {
      row.removeEventListener('scroll', onScroll);
      row.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onScroll);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    };
  }, [rowId, measure, scrollByPlate]);

  const atStart = index <= 0;
  const atEnd = index >= count - 1;
  // Every slide is a plate: the ensemble poster is 01, the last is `count`.
  const current = pad2(index + 1);
  const total = pad2(count);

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
