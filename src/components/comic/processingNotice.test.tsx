import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import ProcessingNotice from './processingNotice'
import { readerProcessingState } from '~/lib/readerProcessing'

describe('ProcessingNotice', () => {
  afterEach(cleanup)
  it('renders nothing when ready', () => {
    const state = readerProcessingState({ status: 'completed' })
    const { container } = render(<ProcessingNotice state={state} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows progress while preparing', () => {
    const state = readerProcessingState({ status: 'processing', pagesTotal: 20, pagesProcessed: 5 })
    render(<ProcessingNotice state={state} />)
    expect(screen.getByText('Preparing pages · 5 of 20')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25')
  })

  it('offers retry on failure', () => {
    const state = readerProcessingState({ status: 'failed' })
    let retried = false
    render(<ProcessingNotice state={state} onRetry={() => (retried = true)} />)
    const button = screen.getByRole('button', { name: 'Check again' })
    button.click()
    expect(retried).toBe(true)
  })

  it('shows the unavailable copy on the reader page', () => {
    const state = readerProcessingState({ status: null })
    let retried = false
    render(<ProcessingNotice state={state} onRetry={() => (retried = true)} />)
    expect(screen.getByText('This issue isn’t ready to read yet.')).toBeInTheDocument()
    expect(screen.getByText('We’re still preparing its pages. Check back soon.')).toBeInTheDocument()
    screen.getByRole('button', { name: 'Try again' }).click()
    expect(retried).toBe(true)
  })

  it('shows the compact unavailable copy for the Read gate', () => {
    const state = readerProcessingState({})
    render(<ProcessingNotice state={state} compact onRetry={() => undefined} />)
    expect(screen.getByText('Not available to read yet')).toBeInTheDocument()
    expect(screen.queryByText('We’re still preparing its pages. Check back soon.')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check again' })).toBeInTheDocument()
  })
})
