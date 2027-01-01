import { test, expect } from '@playwright/test'

test('restaurant invalid reservation blocked', async ({ page }) => {
  await page.goto('/templates/restaurant')
  await expect(page.locator('text=Réserver via WhatsApp')).toHaveCount(0)
})

test('restaurant future reservation enabled', async ({ page }) => {
  await page.goto('/templates/restaurant')
  const future = new Date(Date.now() + 86400000).toISOString().slice(0,10)
  await page.fill('input[type="date"]', future)
  await page.fill('input[type="time"]', '12:00')
  await page.fill('input[type="number"]', '2')
  await expect(page.locator('text=Réserver via WhatsApp')).toBeVisible()
})

test('salon past slot blocked', async ({ page }) => {
  await page.goto('/templates/salon')
  await page.click('button:has-text("Soins")')
  await page.click('button:has-text("Soin visage")')
  const past = new Date(Date.now() - 86400000).toISOString().slice(0,16)
  await page.fill('input[type="datetime-local"]', past)
  await expect(page.locator('text=Confirmer sur WhatsApp')).toHaveCount(0)
})

test('gallery no results and reset', async ({ page }) => {
  await page.goto('/templates')
  await page.fill('input[placeholder*="Rechercher"]', 'zzzz-no-match')
  await expect(page.locator('text=Aucun résultat')).toBeVisible()
  await page.click('button:has-text("Réinitialiser")')
  await expect(page.locator('text=Aucun résultat')).toHaveCount(0)
})

test('mobile arabic rtl', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/templates/cafe')
  await page.click('button:has-text("AR")')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
})
