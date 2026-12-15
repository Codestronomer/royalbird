import { describe, expect, it } from 'vitest'
import { readerProcessingState } from './readerProcessing'

describe('readerProcessingState', () => {
  it('is ready when completed', () => {
    const state = readerProcessingState({ status: 'completed', pagesTotal: 10, pagesProcessed: 10 })
    expect(state.kind).toBe('ready')
    expect(state.canRead).toBe(true)
    expect(state.percent).toBe(100)
  })

  it('is preparing with no pages yet', () => {
    const state = readerProcessingState({ status: 'processing', pagesTotal: 40, pagesProcessed: 10 })
    expect(state.kind).toBe('preparing')
    expect(state.canRead).toBe(false)
    expect(state.percent).toBe(25)
    expect(state.label).toBe('Preparing pages · 10 of 40')
  })

  it('is streamable as soon as some pages exist', () => {
    const state = readerProcessingState({
      status: 'processing',
      pagesTotal: 40,
      pagesProcessed: 5,
      pagesLoaded: 5,
    })
    expect(state.kind).toBe('streaming')
    expect(state.canRead).toBe(true)
  })

  it('flags failure but stays readable with partial pages', () => {
    const failed = readerProcessingState({ status: 'failed', pagesLoaded: 0 })
    expect(failed.kind).toBe('failed')
    expect(failed.canRead).toBe(false)

    const partial = readerProcessingState({ status: 'failed', pagesLoaded: 3 })
    expect(partial.canRead).toBe(true)
  })

  it('is unavailable when status is null with no pages and no pdf', () => {
    const state = readerProcessingState({ status: null })
    expect(state.kind).toBe('unavailable')
    expect(state.canRead).toBe(false)
  })

  it('is unavailable when status is undefined with no pages and no pdf', () => {
    const state = readerProcessingState({})
    expect(state.kind).toBe('unavailable')
    expect(state.canRead).toBe(false)
    expect(state.percent).toBe(0)
  })

  it('is unavailable for idle status with nothing to show', () => {
    const state = readerProcessingState({ status: 'idle' })
    expect(state.kind).toBe('unavailable')
  })

  it('keeps preparing for an unknown status that has a pdf (status may still catch up)', () => {
    const state = readerProcessingState({ status: undefined, hasPdf: true })
    expect(state.kind).toBe('preparing')
  })

  it('is unavailable when a pending job stalls with no progress', () => {
    const state = readerProcessingState({ status: 'pending', pagesTotal: 40, pagesProcessed: 0, stalled: true })
    expect(state.kind).toBe('unavailable')
    expect(state.canRead).toBe(false)
  })

  it('pages still win over a stall', () => {
    const state = readerProcessingState({
      status: 'processing',
      pagesTotal: 40,
      pagesProcessed: 5,
      pagesLoaded: 5,
      stalled: true,
    })
    expect(state.kind).toBe('streaming')
    expect(state.canRead).toBe(true)
  })
})
