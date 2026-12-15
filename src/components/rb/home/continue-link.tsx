'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '~/lib/api';

interface ContinueLinkProps {
  /** CMS id of the issue; reading progress is stored against it. */
  issueId?: string;
  slug: string;
  /** "No. 01" */
  noLabel: string;
}

/**
 * "Continue No. 01 — p. 12 →" for readers with saved progress (direction.md
 * §7.17). Renders nothing for new readers, finished issues or API failures.
 */
export default function ContinueLink({ issueId, slug, noLabel }: ContinueLinkProps) {
  const [page, setPage] = useState<number | null>(null);

  useEffect(() => {
    if (!issueId) return;
    // Reading progress is stored against the reader identity that `api` keeps
    // in localStorage. A first-time visitor has none, so there is nothing to
    // look up — skipping the request avoids a pointless call (the API answers
    // "no progress" with HTTP 500, which would only add a console error).
    try {
      const readerIdentity =
        localStorage.getItem('device_id') ?? localStorage.getItem('auth_token');
      if (!readerIdentity) return;
    } catch {
      return;
    }
    let active = true;
    api
      .getReadingProgress(issueId)
      .then((res) => {
        if (!active) return;
        const progress = res?.success ? res.data : null;
        if (progress && !progress.completed && progress.lastPage > 1) {
          setPage(progress.lastPage);
        }
      })
      .catch(() => {
        // No saved progress, or the API is unavailable: stay quiet.
      });
    return () => {
      active = false;
    };
  }, [issueId]);

  if (page === null) return null;

  return (
    <Link href={`/comics/${slug}/read`} className="rb-link rb-cover-story__continue">
      {`Continue ${noLabel} — p. ${page}`}
    </Link>
  );
}
