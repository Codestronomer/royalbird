'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import ProcessingNotice from '~/components/comic/processingNotice'
import { readerProcessingState } from '~/lib/readerProcessing'
import { useReaderManifestPolling, type ReaderPollSnapshot } from '~/hooks/useReaderManifestPolling'
import { api } from '~/lib/api'
import type { ReadingProgressData } from '~/types/comics'

interface ReadGateProps {
  slug: string
  issueNumber?: number
  issueCount?: number
  initialStatus?: string
  initialTotal?: number
  initialProcessed?: number
  /** The issue's id — enables the "Continue No. 01 — p. 12" label (§7.17). */
  comicId?: string
  /** Short issue label, e.g. "No. 02", used in the button copy. */
  noLabel?: string
  /** Mobile only: a fixed bottom bar repeats the primary action when the
      inline button has scrolled out of view. */
  sticky?: boolean
}

/**
 * Renders the Read action, but gates it behind the PDF processing state. While
 * pages are still being prepared it shows live progress and enables reading as
 * soon as the first page is available.
 */
export default function ReadGate({
  slug,
  issueNumber,
  issueCount = 1,
  initialStatus,
  initialTotal = 0,
  initialProcessed = 0,
  comicId,
  noLabel,
  sticky = false,
}: ReadGateProps) {
  const [snapshot, setSnapshot] = useState<ReaderPollSnapshot>(() => ({
    status: initialStatus,
    pagesTotal: initialTotal,
    pagesProcessed: initialProcessed,
    pagesLoaded: 0,
  }))
  const [progress, setProgress] = useState<ReadingProgressData | null>(null)

  const poll = useCallback(async (): Promise<ReaderPollSnapshot | null> => {
    try {
      const res = await api.getReaderManifest(slug)
      if (!res.success) return null
      const next: ReaderPollSnapshot = {
        status: res.data.comic.processingStatus,
        pagesTotal: res.data.pagesTotal ?? res.data.comic.pagesTotal,
        pagesProcessed: res.data.pagesProcessed ?? res.data.comic.pagesProcessed,
        pagesLoaded: res.data.pages.length,
      }
      setSnapshot(next)
      return next
    } catch {
      // Transient polling errors count towards the stall cap.
      return null
    }
  }, [slug])

  // Saved reading progress: only a last page beyond the first changes the
  // label. Errors and "no progress yet" both leave the plain Read label.
  useEffect(() => {
    if (!comicId) return
    let cancelled = false
    api
      .getReadingProgress(comicId)
      .then((res) => {
        if (!cancelled && res.success && res.data) setProgress(res.data)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [comicId])

  // Without an initial status from the server, fetch one before settling on
  // "unavailable".
  useEffect(() => {
    if (initialStatus != null) return
    void poll()
  }, [initialStatus, poll])

  // Poll only while the manifest says we are still waiting on preparation.
  const shouldPoll =
    readerProcessingState({
      status: snapshot.status,
      pagesTotal: snapshot.pagesTotal,
      pagesProcessed: snapshot.pagesProcessed,
      pagesLoaded: snapshot.pagesLoaded,
    }).kind === 'preparing'

  const { stalled, restart } = useReaderManifestPolling(poll, { active: shouldPoll })

  const state = readerProcessingState({
    status: snapshot.status,
    pagesTotal: snapshot.pagesTotal,
    pagesProcessed: snapshot.pagesProcessed,
    pagesLoaded: snapshot.pagesLoaded,
    stalled,
  })

  const inlineRef = useRef<HTMLDivElement>(null)
  const [inlineVisible, setInlineVisible] = useState(true)

  useEffect(() => {
    if (!sticky || !state.canRead) return
    const target = inlineRef.current
    if (!target) return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry) setInlineVisible(entry.isIntersecting)
      },
      { threshold: 0 }
    )
    observer.observe(target)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sticky, state.canRead])

  if (state.canRead) {
    const fallback =
      issueCount > 1 && issueNumber != null ? `Read issue ${issueNumber}` : 'Read'
    const base = noLabel ? `Read ${noLabel}` : fallback
    const resuming = progress != null && progress.lastPage > 1 && !progress.completed
    const label = resuming
      ? `Continue ${noLabel ?? 'reading'} · p. ${progress.lastPage}`
      : base

    const button = (
      <Link href={`/comics/${slug}/read`} className="rb-btn rb-btn--primary">
        {label}
      </Link>
    )

    if (!sticky) return button

    return (
      <>
        <div ref={inlineRef} className="rb-readgate">
          {button}
        </div>
        {/* Mobile (<900px, see reader.css): repeats the primary action while
            the inline button is off screen. Hidden with opacity only; inert
            while hidden so keyboard and screen readers skip it. */}
        <div
          className={`rb-readgate__sticky${inlineVisible ? ' is-hidden' : ''}`}
          aria-hidden={inlineVisible || undefined}
        >
          <Link
            href={`/comics/${slug}/read`}
            className="rb-btn rb-btn--primary"
            tabIndex={inlineVisible ? -1 : undefined}
          >
            {label}
          </Link>
        </div>
      </>
    )
  }

  const retry = () => {
    restart()
    void poll()
  }

  return (
    <div ref={inlineRef} className="rb-readgate">
      <ProcessingNotice state={state} compact onRetry={retry} />
    </div>
  )
}
