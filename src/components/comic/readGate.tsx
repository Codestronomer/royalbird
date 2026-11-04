'use client'

import { useCallback, useState } from 'react'
import Link from 'next/link'
import { Play } from 'lucide-react'
import ProcessingNotice from '~/components/comic/processingNotice'
import { readerProcessingState } from '~/lib/readerProcessing'
import { useReaderManifestPolling, type ReaderPollSnapshot } from '~/hooks/useReaderManifestPolling'
import { api } from '~/lib/api'

interface ReadGateProps {
  slug: string
  issueNumber?: number
  issueCount?: number
  initialStatus?: string
  initialTotal?: number
  initialProcessed?: number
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
}: ReadGateProps) {
  const [snapshot, setSnapshot] = useState<ReaderPollSnapshot>(() => ({
    status: initialStatus,
    pagesTotal: initialTotal,
    pagesProcessed: initialProcessed,
    pagesLoaded: 0,
  }))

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

  if (state.canRead) {
    const label = issueCount > 1 && issueNumber != null ? `Read issue ${issueNumber}` : 'Read'
    return (
      <Link href={`/comics/${slug}/read`} className="lab-btn lab-btn-accent">
        <Play size={16} /> {label}
      </Link>
    )
  }

  const retry = () => {
    restart()
    void poll()
  }

  return <ProcessingNotice state={state} compact onRetry={retry} />
}
