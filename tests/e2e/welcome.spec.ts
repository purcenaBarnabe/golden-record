import { expect, test } from '@playwright/test'
import { COVER_RELIEF_URL } from '../../src/lib/exhibit-assets'

test('a first visit opens the exhibit without the Voyager welcome celebration', async ({
  page,
}) => {
  let resume!: () => void
  const pending = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route(`**${COVER_RELIEF_URL}`, async (route) => {
    await pending
    await route.continue()
  })

  const welcome = page.locator('.welcome-celebration')
  const zoomIn = page.getByRole('button', { name: 'Zoom in', exact: true })
  try {
    await page.goto('/')
    await expect(page.getByRole('button', { name: 'About this recreation' })).toBeEnabled()
    await expect(page.getByText('Preparing the record')).toBeVisible()
    await expect(welcome).toHaveCount(0)

    resume()
    await expect(zoomIn).toBeEnabled({ timeout: 60_000 })
    await expect(welcome).toHaveCount(0)
    expect(await page.evaluate(() => localStorage.getItem('voyager-welcome-seen'))).toBeNull()
  } finally {
    resume()
  }
})
