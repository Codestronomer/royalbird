'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '~/lib/api';
import type { ReadEventInput } from '~/types/comics';

const SAVE_DEBOUNCE_MS = 1500;
const EVENT_FLUSH_SIZE = 10;

/**
 * Loads and syncs reading progress for a comic (server-side, cross-device for
 * logged-in users; device-scoped for anonymous readers). Also batches
 * page-read telemetry.
 */
export function useReadingProgress(comicId: string | undefined) {
  const [initialPage, setInitialPage] = useState(1);
  const [ready, setReady] = useState(false);

  const latest = useRef<{ page: number; percent: number }>({ page: 1, percent: 0 });
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const events = useRef<ReadEventInput[]>([]);

  useEffect(() => {
    if (!comicId) return;
    let cancelled = false;

    api
      .getReadingProgress(comicId)
      .then((response) => {
        if (!cancelled && response.success && response.data?.lastPage) {
          setInitialPage(response.data.lastPage);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [comicId]);

  const flushEvents = useCallback(() => {
    if (!comicId || events.current.length === 0) return;
    api.sendReadEvents(comicId, events.current);
    events.current = [];
  }, [comicId]);

  const flushProgress = useCallback(() => {
    if (!comicId) return;
    const { page, percent } = latest.current;
    api
      .saveReadingProgress({ comicId, lastPage: page, percent })
      .catch(() => undefined);
  }, [comicId]);

  /** Marks the issue as read to the end (end-of-issue screen, §7.17). */
  const saveComplete = useCallback(
    (lastPage: number) => {
      if (!comicId) return;
      latest.current = { page: lastPage, percent: 100 };
      api
        .saveReadingProgress({ comicId, lastPage, percent: 100, completed: true })
        .catch(() => undefined);
    },
    [comicId]
  );

  const saveProgress = useCallback(
    (page: number, percent: number) => {
      latest.current = { page, percent };
      events.current.push({ page });
      if (events.current.length >= EVENT_FLUSH_SIZE) flushEvents();

      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(flushProgress, SAVE_DEBOUNCE_MS);
    },
    [flushEvents, flushProgress]
  );

  // Flush on unmount / tab hide.
  useEffect(() => {
    const handleHide = () => {
      flushProgress();
      flushEvents();
    };

    document.addEventListener('visibilitychange', handleHide);
    window.addEventListener('pagehide', handleHide);

    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
      handleHide();
      document.removeEventListener('visibilitychange', handleHide);
      window.removeEventListener('pagehide', handleHide);
    };
  }, [flushProgress, flushEvents]);

  return { initialPage, ready, saveProgress, saveComplete };
}
