import { test, expect, type Route } from '@playwright/test'

const READER_RE = /\/api\/comics\/[^/]+\/reader/

function manifest(pages: number, status: string, total: number, processed: number) {
  return {
    success: true,
    data: {
      comic: {
        id: 'e2e',
        slug: 'e2e-comic',
        title: 'E2E Comic',
        readingDirection: 'ltr',
        contentType: 'images',
        isFree: true,
        pageCount: pages,
        previewPageCount: pages,
        processingStatus: status,
        pagesTotal: total,
        pagesProcessed: processed,
      },
      locked: false,
      pageCount: pages,
      pagesTotal: total,
      pagesProcessed: processed,
      pages: Array.from({ length: pages }).map((_, i) => ({
        pageNumber: i + 1,
        thumb: '/e2e-page.webp',
        medium: '/e2e-page.webp',
        high: '/e2e-page.webp',
        high2x: '/e2e-page.webp',
        width: 1000,
        height: 1500,
        isDoubleSpread: false,
        altText: `Page ${i + 1}`,
      })),
    },
  }
}

async function fulfill(route: Route, body: unknown) {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(body),
  })
}

test('shows progress, then streams pages into the reader', async ({ page }) => {
  let call = 0
  await page.route(READER_RE, async (route) => {
    call += 1
    // First poll: nothing rendered yet. Later polls: pages arrive.
    const payload = call <= 1 ? manifest(0, 'processing', 5, 0) : manifest(2, 'processing', 5, 2)
    await fulfill(route, payload)
  })

  await page.goto('/comics/e2e-comic/read')

  await expect(page.getByText(/Preparing pages/)).toBeVisible()
  await expect(page.locator('.ink-reader')).toBeVisible({ timeout: 15_000 })
})

test('enters the reader immediately once pages exist', async ({ page }) => {
  await page.route(READER_RE, (route) => fulfill(route, manifest(3, 'processing', 3, 3)))

  await page.goto('/comics/e2e-comic/read')
  await expect(page.locator('.ink-reader')).toBeVisible({ timeout: 15_000 })
})
