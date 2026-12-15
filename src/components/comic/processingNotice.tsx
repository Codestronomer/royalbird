'use client'

import type { ProcessingState } from '~/lib/readerProcessing'

interface ProcessingNoticeProps {
  state: ProcessingState
  onRetry?: () => void
  /** Compact layout used by the issue-page Read gate. */
  compact?: boolean
}

/**
 * Reader preparation states (direction.md §7.17). Full layout is the reader
 * state screen (display type, primary button); compact is the quiet inline
 * gate on the issue page.
 */
export default function ProcessingNotice({ state, onRetry, compact = false }: ProcessingNoticeProps) {
  if (state.kind === 'ready') return null

  if (state.kind === 'unavailable') {
    if (compact) {
      return (
        <div className="rb-processing rb-processing--compact" role="status" aria-live="polite">
          <p className="rb-small rb-muted">Not available to read yet</p>
          {onRetry && (
            <button type="button" className="rb-link rb-link--plain" onClick={onRetry}>
              Check again
            </button>
          )}
        </div>
      )
    }
    return (
      <div className="rb-processing" role="status" aria-live="polite">
        <p className="rb-display-m">This issue isn&rsquo;t ready to read yet.</p>
        <p className="rb-body rb-muted">Its pages are still being prepared. Please check back soon.</p>
        {onRetry && (
          <button type="button" className="rb-btn rb-btn--primary" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    )
  }

  const isFailed = state.kind === 'failed'

  return (
    <div
      className={compact ? 'rb-processing rb-processing--compact' : 'rb-processing'}
      role="status"
      aria-live="polite"
    >
      <p className={compact ? 'rb-small rb-muted' : 'rb-body'}>{state.label}</p>
      {!isFailed && (
        <div
          className="rb-processing__bar"
          role="progressbar"
          aria-valuenow={state.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          {/* Fill moves with transform (never width) so it stays on the
              compositor; a sliver stays visible at 0%. */}
          <span style={{ transform: `scaleX(${Math.max(0.04, state.percent / 100)})` }} />
        </div>
      )}
      {isFailed && onRetry && (
        <button
          type="button"
          className={compact ? 'rb-link rb-link--plain' : 'rb-btn rb-btn--primary'}
          onClick={onRetry}
        >
          Check again
        </button>
      )}
    </div>
  )
}
