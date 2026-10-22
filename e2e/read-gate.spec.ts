import { test, expect } from '@playwright/test'

const READER_RE = /\/api\/comics\/[^/]+\/reader/

const streamingManifest = {
  success: true,
  data: {
    comic: {
      id: 'e2e',
      slug: 'e2e-comic',
      title: 'E2E Comic',
      readingDirection: 'ltr',
      contentType: 'images',
      isFree: true,
      pageCount: 2,
      previewPageCount: 2,
      processingStatus: 'processing',
      pagesTotal: 2,
      pagesProcessed: 2,
    },
    locked: false,
    pageCount: 2,
    pagesTotal: 2,
    pagesProcessed: 2,
    pages: [
      { pageNumber: 1, medium: '/e2e-page.webp', high: '/e2e-page.webp', width: 1000, height: 1500, isDoubleSpread: false },
      { pageNumber: 2, medium: '/e2e-page.webp', high: '/e2e-page.webp', width: 1000, height: 1500, isDoubleSpread: false },
    ],
  },
}

test('detail page exposes a Read link that reaches the reader', async ({ page }) => {
  // Force the gate into the "readable" state regardless of backend job status.
  await page.route(READER_RE, (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(streamingManifest) })
  )

  await page.goto('/comics/breach')

  const readLink = page.locator('.ink-detail-actions a[href$="/read"]')
  await expect(readLink).toBeVisible({ timeout: 15_000 })
  await expect(readLink).toHaveAttribute('href', /\/read$/)
})
