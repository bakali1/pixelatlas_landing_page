import { expect, test as base, type Page } from '@playwright/test'

const templates = ['cafe', 'auto-repair', 'restaurant', 'salon', 'retail']
const paths = ['/', '/templates', ...templates.map(slug => `/templates/${slug}`)]
const expiry = 'Ce créneau est expiré (heure de Casablanca)'
const notice = 'Aucun message envoyé (démo).'

// Intercept at context level so a popup's first request is covered too.
const test = base.extend<{ external: string[] }>({
  external: [async ({ context, page, baseURL }, use) => {
    const external: string[] = []
    const popups: Page[] = []
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (url.origin === baseURL) return route.continue()
      external.push(url.href)
      return route.abort()
    })
    page.on('popup', popup => popups.push(popup))
    await use(external)
    expect(popups).toHaveLength(0)
    expect(external.filter(url => /(^|\.)(wa\.me|whatsapp\.com)$/.test(new URL(url).hostname))).toEqual([])
  }, { auto: true }]
})

async function visit(page: Page, path: string) {
  const response = await page.goto(path)
  expect(response?.status(), path).toBe(200)
  await page.waitForFunction(() => {
    const root = document.querySelector('#__nuxt') as HTMLElement & { __vue_app__?: unknown }
    return Boolean(root?.__vue_app__)
  })
}

function button(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true })
}

async function preview(page: Page, label: string, message: string) {
  const before = page.url()
  await button(page, label).click()
  const modal = page.getByRole('dialog', { name: `${label} (aperçu local)` })
  await expect(modal).toBeVisible()
  await expect(modal.getByText(notice, { exact: true })).toBeVisible()
  await expect(modal.locator('[data-slot=body] p')).toContainText(message)
  await expect(page.locator('a[href*="wa.me"], a[href*="whatsapp.com"]')).toHaveCount(0)
  await button(page, 'Fermer').click()
  await expect(modal).toHaveCount(0)
  await expect(page).toHaveURL(before)
}

test('gallery filters, previews a real message and keeps the selected business across templates', async ({ page }) => {
  await visit(page, '/templates')
  const search = page.getByPlaceholder('Rechercher...')
  await search.fill('zzzz-no-match')
  await expect(page.getByText('Aucun résultat')).toBeVisible()
  await button(page, 'Réinitialiser').click()
  await expect(page.getByText('Aucun résultat')).toHaveCount(0)
  await search.fill('Garage Demo Fes')
  await button(page, 'Choisir').click()
  await expect(page.getByRole('heading', { name: 'Business actif: Garage Demo Fes' })).toBeVisible()
  await preview(page, 'WhatsApp PixelAtlas', 'Bonjour, je souhaite un site pour Garage Demo Fes à Fes.')
  await page.locator('a[href="/templates/restaurant"]').click()
  await expect(page.locator('h1')).toHaveText('Garage Demo Fes')
  await visit(page, '/templates/salon')
  await expect(page.locator('h1')).toHaveText('Salon Demo Marrakech')
})

test('English and Arabic previews localize the business message and disclosure', async ({ page }) => {
  await visit(page, '/templates')
  const before = page.url()
  for (const [language, label, heading, message, disclosure, close] of [
    ['English', 'WhatsApp PixelAtlas', 'local preview', 'Hello, I would like a website for Restaurant Atlas Demo in Casablanca.', 'No message sent (demo).', 'Close'],
    ['العربية', 'واتساب PixelAtlas', 'معاينة محلية', 'مرحباً، أرغب في موقع لـ Restaurant Atlas Demo في Casablanca.', 'لم يتم إرسال أي رسالة (تجربة).', 'إغلاق']
  ] as const) {
    await button(page, language).click()
    await button(page, label).click()
    const modal = page.getByRole('dialog', { name: `${label} (${heading})` })
    await expect(modal.getByText(message, { exact: true })).toBeVisible()
    await expect(modal.getByText(disclosure, { exact: true })).toBeVisible()
    await button(page, close).click()
    await expect(modal).toHaveCount(0)
    await expect(page).toHaveURL(before)
  }
})

test('garage emergency preview and quote require no external contact, empty services block quotes', async ({ page }) => {
  await visit(page, '/templates/auto-repair')
  await preview(page, 'Urgence panne', 'Urgence panne pour Garage Demo Fes à Fes.')
  const label = 'Envoyer le devis sur WhatsApp'
  await preview(page, label, 'Services: mécanique.')
  await page.getByRole('checkbox', { name: 'mécanique' }).click()
  await expect(button(page, label)).toHaveCount(0)
  await expect(page.getByText('Sélectionnez au moins un service')).toBeVisible()
  await page.getByRole('checkbox', { name: 'pneumatique' }).click()
  await preview(page, label, 'Services: pneumatique.')
})

test('retail supports removal and clearing and blocks empty checkout', async ({ page }) => {
  await visit(page, '/templates/retail')
  const checkout = 'Commander sur WhatsApp'
  await expect(button(page, checkout)).toHaveCount(0)
  await expect(page.getByText('Panier vide')).toBeVisible()
  const add = button(page, 'Ajouter')
  await add.first().click()
  await preview(page, checkout, 'Sneakers = 450 MAD')
  await button(page, 'Retirer Sneakers').click()
  await expect(button(page, checkout)).toHaveCount(0)
  await add.first().click()
  await add.nth(1).click()
  await expect(page.getByText('Total: 1050 MAD')).toBeVisible()
  await button(page, 'Vider le panier').click()
  await expect(button(page, checkout)).toHaveCount(0)
  await expect(page.getByText('Panier vide')).toBeVisible()
})

test('cafe requires a non-blank order and trims the preview', async ({ page }) => {
  await visit(page, '/templates/cafe')
  const label = 'Commander / Réserver table'
  await page.locator('textarea').fill('   ')
  await expect(button(page, label)).toHaveCount(0)
  await page.locator('textarea').fill('  Espresso  ')
  await preview(page, label, 'Commande café pour Cafe Demo Rabat: Espresso')
})

for (const slug of ['restaurant', 'salon']) {
  test(`${slug} checks Casablanca expiry at click time`, async ({ page }) => {
    // At this instant Casablanca is 12:00. The 12:05 slot expires after five minutes.
    await page.clock.install({ time: new Date('2026-07-10T11:00:00Z') })
    await visit(page, `/templates/${slug}`)
    const salon = slug === 'salon'
    const label = salon ? 'Confirmer sur WhatsApp' : 'Réserver via WhatsApp'
    const submit = button(page, label)
    const when = page.locator('input[type=datetime-local]')
    if (salon) {
      await button(page, 'Soins').click()
      await button(page, 'Réserver').first().click()
      await when.fill('2026-07-10T11:59')
      await expect(submit).toHaveCount(0)
      await when.fill('2026-07-10T12:05')
    } else {
      await expect(submit).toHaveCount(0)
      await page.locator('input[type=date]').fill('2026-07-10')
      await page.locator('input[type=time]').fill('12:05')
      for (const n of ['0', '1', '20', '21', '1.5', '2']) {
        await page.locator('input[type=number]').fill(n)
        await expect(submit).toHaveCount(['1', '20', '2'].includes(n) ? 1 : 0)
      }
    }
    await expect(submit).toBeVisible()
    await page.clock.fastForward(6 * 60000)
    await submit.click()
    await expect(page.getByText(expiry)).toBeVisible()
    await expect(page.getByText(notice)).toHaveCount(0)
    await expect(page.getByRole('dialog', { name: /aperçu local/ })).toHaveCount(0)
    await expect(submit).toHaveCount(0)
    if (salon) {
      await page.keyboard.press('Escape')
      await expect(when).toHaveCount(0)
      await button(page, 'Réserver').first().click()
      await expect(when).toHaveValue('')
      await when.fill('2026-07-10T12:15')
    } else {
      await page.locator('input[type=time]').fill('12:15')
    }
    await expect(page.getByText(expiry)).toHaveCount(0)
    await preview(page, label, '12:15')
  })
}

test('maps require fresh consent, and the built preview has no import controls', async ({ page, external }) => {
  for (const slug of templates) {
    await visit(page, `/templates/${slug}`)
    await expect(page.locator('input[type=file]')).toHaveCount(0)
    await expect(button(page, 'Importer JSON local')).toHaveCount(0)
    await expect(button(page, 'Réinitialiser')).toHaveCount(0)
    await expect(page.locator('iframe')).toHaveCount(0)
    await expect(button(page, 'Afficher la carte')).toBeVisible()
  }
  expect(external.filter(url => /google\.com/.test(url))).toEqual([])
  const frame = page.locator('iframe')
  const url = 'https://www.google.com/maps?q=Tangier&output=embed'
  await button(page, 'Afficher la carte').click()
  await expect(frame).toHaveAttribute('src', url)
  await expect(frame).toHaveAttribute('referrerpolicy', 'no-referrer')
  await expect.poll(() => external.includes(url)).toBe(true)
  await button(page, 'Masquer la carte').click()
  await expect(frame).toHaveCount(0)
  await button(page, 'Afficher la carte').click()
  await expect(frame).toHaveCount(1)
  await page.getByRole('combobox').click()
  await page.getByRole('option', { name: /Garage Demo Fes/ }).click()
  await expect(page.locator('h1')).toHaveText('Garage Demo Fes')
  await expect(frame).toHaveCount(0)
  await expect(button(page, 'Afficher la carte')).toBeVisible()
})

for (const width of [390, 320]) {
  test(`Arabic RTL stays within both edges at ${width}px`, async ({ page }) => {
    test.slow()
    await page.setViewportSize({ width, height: 844 })
    for (const path of paths) {
      await visit(page, path)
      if (path === '/') await button(page, 'العربية').click()
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
      const bounds = await page.evaluate(async () => {
        await document.fonts.ready
        const outside = Array.from(document.body.querySelectorAll('*')).flatMap((el) => {
          const { left, right, width, height } = el.getBoundingClientRect()
          if (!width || !height || getComputedStyle(el).visibility !== 'visible') return []
          if (left >= -1 && right <= innerWidth + 1) return []
          return [{ tag: el.tagName, classes: el.getAttribute('class'), left, right }]
        })
        return { html: document.documentElement.scrollWidth, body: document.body.scrollWidth, outside }
      })
      expect.soft(bounds.outside, path).toEqual([])
      expect.soft(bounds.html, path).toBeLessThanOrEqual(width + 1)
      expect.soft(bounds.body, path).toBeLessThanOrEqual(width + 1)
    }
  })
}

test('dark template cards have readable foregrounds', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  for (const slug of templates) {
    await visit(page, `/templates/${slug}`)
    await expect(page.locator('html')).toHaveClass(/dark/)
    const ratios = await page.locator('main [data-slot=root]:has(> [data-slot=body])').evaluateAll((cards) => {
      // Use the browser's sRGB conversion, including for CSS oklch() colors.
      const ctx = document.createElement('canvas').getContext('2d')!
      function luminance(color: string) {
        ctx.clearRect(0, 0, 1, 1)
        ctx.fillStyle = color
        ctx.fillRect(0, 0, 1, 1)
        const rgba = ctx.getImageData(0, 0, 1, 1).data
        if (rgba[3] !== 255) throw new Error(`Expected an opaque card color: ${color}`)
        return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
          const c = rgba[i]! / 255
          return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        }, 0)
      }
      return cards.flatMap((card) => {
        const bg = luminance(getComputedStyle(card).backgroundColor)
        return [card, ...card.querySelectorAll('p, h2, h3, label')].map((element) => {
          const fg = luminance(getComputedStyle(element).color)
          return { bg, ratio: (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05), text: element.textContent?.slice(0, 50) }
        })
      })
    })
    expect(ratios.length, slug).toBeGreaterThan(0)
    for (const { bg, ratio, text } of ratios) {
      expect(bg, slug).toBeLessThan(0.5)
      expect.soft(ratio, `${slug}: ${text}`).toBeGreaterThanOrEqual(4.5)
    }
  }
})

test('static deep links have unique metadata, JSON-LD and live assets', async ({ page, request }) => {
  test.slow()
  const titles = new Set<string>()
  for (const path of paths) {
    await visit(page, path)
    const url = `https://pixelatlas.online${path}`
    const title = await page.title()
    titles.add(title)
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', url)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url)
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title)
    await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', /\S/)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://pixelatlas.online/og-image.png')
    await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630')
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').innerText())
    expect(schema['@context']).toBe('https://schema.org')
    expect(schema['@type']).toBe(path === '/' ? 'ProfessionalService' : path === '/templates' ? 'CollectionPage' : 'WebPage')
    expect(schema.url).toBe(url)
    expect(schema.image).toBe('https://pixelatlas.online/og-image.png')
  }
  expect(titles.size).toBe(paths.length)
  for (const asset of ['/favicon.ico', '/favicon.svg', '/og-image.png', '/robots.txt', '/sitemap.xml']) {
    const response = await request.get(asset)
    expect(response.status(), asset).toBe(200)
    expect(response.headers()['content-type'], asset).not.toContain('text/html')
  }
})

test('Arabic navigation returns to a localized homepage', async ({ page }) => {
  await visit(page, '/templates/cafe')
  await button(page, 'العربية').click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.getByRole('link', { name: 'القوالب' })).toBeVisible()
  await page.locator('header a[href="/"]').click()
  await expect(page).toHaveURL('/')
  await expect(page.locator('h1')).toContainText('مشروعك على الويب')
  await expect(page.locator('main')).toContainText('3 سنوات')
  await expect(page.locator('main')).toContainText('وفية')
  await expect(page.locator('main')).not.toContainText(/وفيδة|3 ans|48 h/)
})
