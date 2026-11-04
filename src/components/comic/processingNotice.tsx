'use client'

import type { ProcessingState } from '~/lib/readerProcessing'

interface ProcessingNoticeProps {
  state: ProcessingState
  onRetry?: () => void
  /** Compact layout used by the issue-page Read gate. */
  compact?: boolean
}

export default function ProcessingNotice({ state, onRetry, compact = false }: ProcessingNoticeProps) {
  if (state.kind === 'ready') return null

  if (state.kind === 'unavailable') {
    return (
      <div className="ink-processing" role="status" aria-live="polite">
        <p className="ink-processing-heading">
          {compact ? 'Not available to read yet' : 'This issue isn’t ready to read yet.'}
        </p>
        {!compact && (
          <p className="ink-processing-text">
            Its pages are still being prepared. Please check back soon.
          </p>
        )}
        {onRetry && (
          <button type="button" className="lab-btn lab-btn-accent" onClick={onRetry}>
            {compact ? 'Check again' : 'Try again'}
          </button>
        )}
      </div>
    )
  }

  const isFailed = state.kind === 'failed'

  return (
    <div className="ink-processing" role="status" aria-live="polite">
      <p className="ink-processing-label">{state.label}</p>
      {!isFailed && (
        <div
          className="ink-processing-bar"
          role="progressbar"
          aria-valuenow={state.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${Math.max(4, state.percent)}%` }} />
        </div>
      )}
      {isFailed && onRetry && (
        <button type="button" className="lab-btn lab-btn-accent" onClick={onRetry}>
          Check again
        </button>
      )}
    </div>
  )
}
