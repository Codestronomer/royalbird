import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useReaderManifestPolling } from './useReaderManifestPolling'

const snapshot = { status: 'pending', pagesTotal: 10, pagesProcessed: 0, pagesLoaded: 0 }

describe('useReaderManifestPolling', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('stalls after 10 consecutive unchanged polls', async () => {
    vi.useFakeTimers()
    const poll = vi.fn(async () => snapshot)
    const { result } = renderHook(() => useReaderManifestPolling(poll))

    // Poll 1 sets the baseline; 10 further unchanged polls trigger the stall.
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000 * 11)
    })
    expect(result.current.stalled).toBe(true)
    expect(poll).toHaveBeenCalledTimes(11)
  })

  it('does not stall while any progress keeps arriving', async () => {
    vi.useFakeTimers()
    let processed = 0
    const poll = vi.fn(async () => ({ ...snapshot, pagesProcessed: ++processed }))
    const { result } = renderHook(() => useReaderManifestPolling(poll))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000 * 12)
    })
    expect(result.current.stalled).toBe(false)
  })

  it('resets the counter when progress arrives after unchanged polls', async () => {
    vi.useFakeTimers()
    let processed = 0
    const poll = vi.fn(async () => ({ ...snapshot, pagesProcessed: processed }))
    const { result } = renderHook(() => useReaderManifestPolling(poll))

    // 9 unchanged polls...
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000 * 10)
    })
    expect(result.current.stalled).toBe(false)
    // ...then progress arrives: the counter resets.
    processed = 5
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000)
    })
    expect(result.current.stalled).toBe(false)
  })

  it('restarts polling after a stall', async () => {
    vi.useFakeTimers()
    const poll = vi.fn(async () => snapshot)
    const { result } = renderHook(() => useReaderManifestPolling(poll))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000 * 11)
    })
    expect(result.current.stalled).toBe(true)
    const calls = poll.mock.calls.length

    act(() => result.current.restart())
    expect(result.current.stalled).toBe(false)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3000 * 5)
    })
    // Polling resumed, but 5 fresh polls are not enough to stall again.
    expect(poll.mock.calls.length).toBe(calls + 5)
    expect(result.current.stalled).toBe(false)
  })
})
