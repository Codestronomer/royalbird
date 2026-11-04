'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const POLL_MS = 3000;
const STALL_LIMIT = 10;

export interface ReaderPollSnapshot {
  status?: string | null;
  pagesTotal?: number;
  pagesProcessed?: number;
  pagesLoaded: number;
}

export interface ReaderManifestPolling {
  /** True after `stallLimit` consecutive polls showed no change. */
  stalled: boolean;
  /** Restart polling after a stall (Try again / Check again). */
  restart: () => void;
}

const snapshotKey = (snapshot: ReaderPollSnapshot): string =>
  `${snapshot.status ?? 'null'}|${snapshot.pagesTotal ?? 0}|${snapshot.pagesProcessed ?? 0}|${snapshot.pagesLoaded}`;

/**
 * Shared polling loop for the reader manifest. Polls on an interval while
 * active; if `stallLimit` consecutive polls show no change (status, counters
 * and loaded pages all unchanged — any progress resets the counter), it flips
 * `stalled` and stops until `restart` is called.
 */
export function useReaderManifestPolling(
  poll: () => Promise<ReaderPollSnapshot | null>,
  options?: { active?: boolean; pollMs?: number; stallLimit?: number }
): ReaderManifestPolling {
  const { active = true, pollMs = POLL_MS, stallLimit = STALL_LIMIT } = options ?? {};
  const [stalled, setStalled] = useState(false);
  const lastKey = useRef<string | null>(null);
  const unchanged = useRef(0);

  useEffect(() => {
    if (!active || stalled) return;
    let disposed = false;

    const tick = async () => {
      const snapshot = await poll();
      if (disposed) return;
      if (!snapshot) {
        // Failed polls count as "no change" so a dead endpoint also stalls out.
        unchanged.current += 1;
      } else {
        const key = snapshotKey(snapshot);
        if (key === lastKey.current) {
          unchanged.current += 1;
        } else {
          unchanged.current = 0;
          lastKey.current = key;
        }
      }
      if (unchanged.current >= stallLimit) setStalled(true);
    };

    const timer = setInterval(() => void tick(), pollMs);
    return () => {
      disposed = true;
      clearInterval(timer);
    };
  }, [active, stalled, poll, pollMs, stallLimit]);

  const restart = useCallback(() => {
    unchanged.current = 0;
    lastKey.current = null;
    setStalled(false);
  }, []);

  return { stalled, restart };
}
