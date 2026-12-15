import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import ReadGate from './readGate'
import { api } from '~/lib/api'

vi.mock('~/lib/api', () => ({
  api: {
    getReaderManifest: vi.fn(),
    getReadingProgress: vi.fn(),
  },
}))

const mockedApi = vi.mocked(api, true)

// jsdom has no IntersectionObserver; capture instances so tests can decide
// whether the inline action is on screen.
type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void
const observers: Array<{ callback: ObserverCallback; disconnect: () => void }> = []

class MockIntersectionObserver {
  callback: ObserverCallback
  constructor(callback: ObserverCallback) {
    this.callback = callback
    observers.push({ callback: this.callback, disconnect: () => undefined })
  }
  observe() {
    /* no-op: tests drive the callback directly */
  }
  unobserve() {
    /* no-op */
  }
  disconnect() {
    /* no-op */
  }
}

beforeEach(() => {
  mockedApi.getReaderManifest.mockResolvedValue({
    success: true,
    data: {
      comic: {
        id: 'c1',
        slug: 'breach',
        title: 'Breach #Issue 1',
        readingDirection: 'ltr',
        contentType: 'images',
        isFree: true,
        pageCount: 24,
        previewPageCount: 24,
        processingStatus: 'completed',
      },
      locked: false,
      pageCount: 24,
      pages: [{ pageNumber: 1 }],
    },
  } as never)
  mockedApi.getReadingProgress.mockResolvedValue({ success: true, data: null } as never)
  vi.stubGlobal('IntersectionObserver', MockIntersectionObserver)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
  observers.length = 0
  vi.unstubAllGlobals()
})

describe('ReadGate', () => {
  it('links to the reader with the noLabel copy', async () => {
    render(<ReadGate slug="breach" noLabel="No. 01" />)
    const link = await screen.findByRole('link', { name: 'Read No. 01' })
    expect(link.getAttribute('href')).toBe('/comics/breach/read')
  })

  it('falls back to the old label without noLabel', async () => {
    render(<ReadGate slug="breach" issueNumber={2} issueCount={2} />)
    expect(await screen.findByRole('link', { name: 'Read issue 2' })).toBeInTheDocument()
  })

  it('continues from saved progress', async () => {
    mockedApi.getReadingProgress.mockResolvedValue({
      success: true,
      data: { comic: 'c1', lastPage: 12, percent: 50, completed: false },
    } as never)
    render(<ReadGate slug="breach" comicId="c1" noLabel="No. 01" />)
    const link = await screen.findByRole('link', { name: 'Continue No. 01 — p. 12' })
    expect(link.getAttribute('href')).toBe('/comics/breach/read')
  })

  it('keeps the plain label once the issue is completed', async () => {
    mockedApi.getReadingProgress.mockResolvedValue({
      success: true,
      data: { comic: 'c1', lastPage: 12, percent: 100, completed: true },
    } as never)
    render(<ReadGate slug="breach" comicId="c1" noLabel="No. 01" />)
    expect(await screen.findByRole('link', { name: 'Read No. 01' })).toBeInTheDocument()
  })

  it('renders the mobile sticky bar inert until the inline action leaves the viewport', async () => {
    render(<ReadGate slug="breach" noLabel="No. 01" sticky />)
    await screen.findByRole('link', { name: 'Read No. 01' })
    const bar = document.querySelector('.rb-readgate__sticky')!
    expect(bar).not.toBeNull()
    // The bar exists but is inert while the inline action is visible.
    expect(bar.getAttribute('aria-hidden')).toBe('true')
    expect(bar.className).toContain('is-hidden')
    expect(bar.querySelector('a')?.getAttribute('tabindex')).toBe('-1')

    // The inline button scrolls out of view: the bar becomes active.
    act(() => observers.forEach((o) => o.callback([{ isIntersecting: false }])))
    await waitFor(() => {
      const current = document.querySelector('.rb-readgate__sticky')!
      expect(current.className).not.toContain('is-hidden')
      expect(current.getAttribute('aria-hidden')).toBeNull()
    })
    expect(
      (document.querySelector('.rb-readgate__sticky a')!).getAttribute('tabindex')
    ).toBeNull()
  })
})

// Local import so the act helper stays below the mock setup.
import { act } from '@testing-library/react'
