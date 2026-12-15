export type ProcessingKind = 'ready' | 'streaming' | 'preparing' | 'failed' | 'unavailable'

export interface ProcessingState {
  kind: ProcessingKind
  percent: number
  label: string
  canRead: boolean
  /** Extra explanatory copy (used for 'unavailable'). */
  detail?: string
}

export interface ReaderProcessingInput {
  status?: string | null
  pagesTotal?: number
  pagesProcessed?: number
  pagesLoaded?: number
  /** Whether the comic has a source PDF available. */
  hasPdf?: boolean
  /** True when polling stalled (no progress for several consecutive polls). */
  stalled?: boolean
}

const clampPercent = (value: number): number => {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, Math.round(value)))
}

const progressPercent = (processed: number, total: number): number => {
  if (!Number.isFinite(total) || total <= 0) return 0
  return clampPercent((processed / total) * 100)
}

/** "Preparing pages · 12 of 24"; without a known total just "Preparing pages". */
const preparingLabel = (processed: number, total: number): string =>
  total > 0 ? `Preparing pages · ${processed} of ${total}` : 'Preparing pages'

/**
 * Derives the reader-facing processing state. Pages that have already rendered
 * are readable immediately (streaming), even while the comic is still being
 * processed; a completed comic is always ready. States that can never resolve
 * (no status, no pages, no PDF, or a stalled job) map to 'unavailable' instead
 * of waiting forever.
 */
export function readerProcessingState({
  status,
  pagesTotal = 0,
  pagesProcessed = 0,
  pagesLoaded = 0,
  hasPdf = false,
  stalled = false,
}: ReaderProcessingInput): ProcessingState {
  const percent = progressPercent(pagesProcessed, pagesTotal)

  if (status === 'failed') {
    return {
      kind: 'failed',
      percent,
      label: 'Page processing failed. Please try again later.',
      canRead: pagesLoaded > 0,
    }
  }

  if (status === 'completed') {
    return { kind: 'ready', percent: 100, label: 'Ready to read', canRead: true }
  }

  // Any rendered page is readable right away, whatever the status.
  if (pagesLoaded > 0) {
    const label = preparingLabel(pagesProcessed, pagesTotal)
    return { kind: 'streaming', percent, label, canRead: true }
  }

  // A stalled job never produced progress: stop waiting and say so.
  if (stalled) {
    return {
      kind: 'unavailable',
      percent,
      label: 'Not available to read yet',
      canRead: false,
      detail: 'Its pages are still being prepared. Please check back soon.',
    }
  }

  // null / undefined / 'idle' with nothing to show will not resolve on its own.
  if (!status || status === 'idle') {
    if (hasPdf) {
      // A PDF exists but the status has not caught up yet; keep checking —
      // the pdf-only ready path still needs status === 'completed'.
      return { kind: 'preparing', percent, label: preparingLabel(0, 0), canRead: false }
    }
    return {
      kind: 'unavailable',
      percent,
      label: 'Not available to read yet',
      canRead: false,
      detail: 'Its pages are still being prepared. Please check back soon.',
    }
  }

  // pending / processing / other known statuses.
  return { kind: 'preparing', percent, label: preparingLabel(pagesProcessed, pagesTotal), canRead: false }
}
