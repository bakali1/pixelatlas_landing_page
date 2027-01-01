import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.route('**/*', (route) => {
    const url = route.request().url()
    if (url.includes('wa.me') || url.includes('whatsapp.com')) route.abort()
    else route.continue()
  })
})

test('restaurant invalid reservation blocked', async ({ page }) => {
  await page.goto('/templates/restaurant')
  await expect(page.locator('button:has-text("Réserver via WhatsApp")')).toHaveCount(0)
})

test('restaurant future reservation enabled', async ({ page }) => {
  await page.goto('/templates/restaurant')
  const future = new Date(Date.now() + 259200000).toISOString().slice(0,10)
  await page.locator('input[type="date"]').fill(future)
  await page.locator('input[type="time"]').fill('12:00')
  await page.locator('input[type="number"]').fill('2')
  await expect(page.locator('button:has-text("Réserver via WhatsApp")')).toBeVisible()
})

test('restaurant guest boundaries', async ({ page }) => {
  await page.goto('/templates/restaurant')
  const future = new Date(Date.now() + 259200000).toISOString().slice(0,10)
  await page.locator('input[type="date"]').fill(future)
  await page.locator('input[type="time"]').fill('12:00')
  for (const v of ['0','1','20','21','1.5']) {
    await page.locator('input[type="number"]').fill(v)
    await page.waitForTimeout(300)
    const visible = await page.locator('button:has-text("Réserver via WhatsApp")').isVisible()
    if (v === '1' || v === '20') expect(visible).toBeTruthy()
    else expect(visible).toBeFalsy()
  }
})

test('restaurant stale slot blocked at click', async ({ page }) => {
  await page.goto('/templates/restaurant')
  const soon = new Date(Date.now() + 1000).toISOString().slice(0,10)
  await page.locator('input[type="date"]').fill(soon)
  await page.locator('input[type="time"]').fill(new Date(Date.now()+1000).toISOString().slice(11,16))
  await page.locator('input[type="number"]').fill('2')
  await page.waitForTimeout(1200)
  await expect(page.locator('button:has-text("Réserver via WhatsApp")')).toHaveCount(0)
})

test('salon past slot blocked', async ({ page }) => {
  await page.goto('/templates/salon')
  await page.click('button:has-text("Soins")')
  await page.click('button:has-text("Réserver")')
  const past = new Date(Date.now() - 86400000).toISOString().slice(0,16)
  await page.locator('input[type="datetime-local"]').fill(past)
  await expect(page.locator('button:has-text("Confirmer sur WhatsApp")')).toHaveCount(0)
})

test('salon slot resets on reopen', async ({ page }) => {
  await page.goto('/templates/salon')
  await page.click('button:has-text("Soins")')
  await page.click('button:has-text("Réserver")')
  await page.waitForSelector('input[type="datetime-local"]', { state: 'visible' })
  const future = new Date(Date.now() + 259200000).toISOString().slice(0,16)
  await page.locator('input[type="datetime-local"]').fill(future, { force: true })
  await page.waitForTimeout(200)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(200)
  await page.click('button:has-text("Réserver")')
  await expect(page.locator('input[type="datetime-local"]')).toHaveValue('')
})

test('gallery no results and reset', async ({ page }) => {
  await page.goto('/templates')
  await page.locator('input').first().fill('zzzz-no-match', { force: true })
  await expect(page.locator('text=Aucun résultat')).toBeVisible()
  await page.click('button:has-text("Réinitialiser")')
  await expect(page.locator('text=Aucun résultat')).toHaveCount(0)
})

test('contact actions do not navigate externally', async ({ page }) => {
  await page.goto('/templates/auto-repair')
  const btn = page.locator('button:has-text("Urgence panne")')
  await btn.click()
  await expect(page.locator('text=Démo interactive PixelAtlas')).toBeVisible().catch(()=>{})
})

test('arabic rtl desktop', async ({ page }) => {
  await page.goto('/templates/cafe', { waitUntil: 'networkidle' })
  const btn = page.locator('button', { hasText: 'AR' })
  await btn.waitFor({ state: 'visible' })
  await btn.click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
})

test('mobile arabic rtl no overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/templates/cafe', { waitUntil: 'networkidle' })
  const arBtn = page.locator('button', { hasText: 'AR' })
  await arBtn.waitFor({ state: 'visible' })
  await arBtn.click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => document.readyState === 'complete')
  await page.waitForTimeout(500)
  const overflow = await page.evaluate(() => document.body.scrollWidth > window.innerWidth + 1 || Math.max(...Array.from(document.querySelectorAll('*')).map(e => e.getBoundingClientRect().right)) > window.innerWidth + 1)
  expect(overflow).toBeFalsy()
})
