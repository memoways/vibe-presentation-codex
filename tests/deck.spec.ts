import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { Deck } from '../src/engine/content'
import { readDeck } from '../scripts/content'

const slide = (page: Page) => page.locator('.slide')
const stage = (page: Page) => page.locator('.stage')
const panel = (page: Page) => page.locator('#context-panel')
const deck: Pick<Deck, 'order'> = JSON.parse(readFileSync('content/deck.json', 'utf8'))
const count = deck.order.length
const slideNumber = (id: string) => deck.order.indexOf(id) + 1

for (const [width, height] of [[1920, 1080], [1366, 768], [844, 390], [390, 844]]) {
  test(`les slides et leur contexte tiennent dans ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    for (let index = 1; index <= count; index++) {
      await expect(slide(page)).toHaveAttribute('data-slide', String(index))
      await expect(panel(page)).toHaveCount(0)
      const original = await stage(page).boundingBox()
      expect(original).not.toBeNull()
      expect(original!.width / original!.height).toBeCloseTo(16 / 9, 2)
      await page.keyboard.press('i')
      await expect(panel(page)).toBeVisible()
      await expect(panel(page).locator('.panel-prose p').first()).not.toBeEmpty()
      expect(await stage(page).boundingBox()).toEqual(original)
      expect(await page.evaluate(() => ({
        x: document.documentElement.scrollWidth - window.innerWidth,
        y: document.documentElement.scrollHeight - window.innerHeight,
      }))).toEqual({ x: 0, y: 0 })
      await page.keyboard.press('Escape')
      await expect(panel(page)).toHaveCount(0)
      const steps = Number(await slide(page).getAttribute('data-steps'))
      for (let step = 1; step < steps; step++) {
        await page.keyboard.press('PageDown')
        await expect(slide(page)).toHaveAttribute('data-step', String(step))
        expect(await slide(page).locator('h1, .closing-line, .cycle-legend, .qr-pair').evaluateAll(elements =>
          elements.every(element => {
            const bounds = element.getBoundingClientRect()
            const frame = element.closest('.slide')!.getBoundingClientRect()
            return bounds.top >= frame.top && bounds.bottom <= frame.bottom + 1 &&
              bounds.left >= frame.left && bounds.right <= frame.right + 1
          }),
        )).toBe(true)
      }
      if (index < count) await page.keyboard.press('PageDown')
    }
  })
}

test('touches, étapes inverses, clics et URL partageable', async ({ page }) => {
  const opening = slideNumber('01-qui-decide')
  const film = slideNumber('02-rituel-de-la-coupe')
  test.skip(!opening || !film, 'Cette édition ne contient pas les scènes testées.')
  await page.goto('/#/' + opening)
  for (const key of ['ArrowRight', 'Space']) await page.keyboard.press(key)
  await expect(slide(page)).toHaveAttribute('data-step', '2')
  if (opening < count) {
    await page.keyboard.press('ArrowDown')
    await expect(slide(page)).toHaveAttribute('data-slide', String(opening + 1))
    await page.keyboard.press('PageUp')
  }
  await expect(slide(page)).toHaveAttribute('data-step', '2')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowLeft')
  await expect(slide(page)).toHaveAttribute('data-step', '0')
  await page.keyboard.press('End')
  await expect(slide(page)).toHaveAttribute('data-slide', String(count))
  await page.keyboard.press('Home')
  await expect(slide(page)).toHaveAttribute('data-slide', '1')
  await page.goto('/#/' + opening)
  const box = (await stage(page).boundingBox())!
  await page.mouse.click(box.x + box.width * .84, box.y + box.height * .5)
  await expect(slide(page)).toHaveAttribute('data-step', '1')
  await page.mouse.click(box.x + box.width * .16, box.y + box.height * .5)
  await expect(slide(page)).toHaveAttribute('data-step', '0')
  await page.goto('/#/' + film)
  await page.reload()
  await expect(slide(page)).toHaveAttribute('data-slide', String(film))
})

test('contrôles cachés au repos et contexte mémorisé', async ({ page }) => {
  await page.goto('/')
  const chrome = page.locator('.deck-controls')
  await expect(chrome).toHaveCSS('opacity', '0')
  const box = (await stage(page).boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await expect(chrome).toHaveCSS('opacity', '1')
  await page.getByRole('button', { name: 'En savoir plus' }).click()
  await expect(panel(page)).toBeVisible()
  await page.reload()
  await expect(panel(page)).toBeVisible()
  await page.keyboard.press('F')
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true)
  await expect(panel(page)).toHaveCount(0)
  await expect(page.locator('.context-hint')).toHaveCount(0)
  await page.keyboard.press('i')
  await expect(panel(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel(page)).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(true)
  await page.keyboard.press('Escape')
  await expect.poll(() => page.evaluate(() => Boolean(document.fullscreenElement))).toBe(false)
  await expect(panel(page)).toBeVisible()
  await page.keyboard.press('i')
  await page.mouse.move(box.x + box.width * .7, box.y + box.height / 2)
  await expect(chrome).toHaveCSS('opacity', '1')
  await expect(chrome).toHaveCSS('opacity', '0', { timeout: 5000 })
  await expect(stage(page)).toHaveCSS('cursor', 'none')
})

test('le réseau se recentre à la souris et au clavier', async ({ page }) => {
  const number = slideNumber('07-maitrise-contexte')
  test.skip(!number, 'Cette édition ne contient pas la scène testée.')
  await page.goto('/#/' + number)
  const context = page.getByRole('button', { name: 'contexte', exact: true })
  const audience = page.getByRole('button', { name: 'public', exact: true })
  const link = page.locator('.semantic-network line').nth(3)
  const original = await link.getAttribute('x1')
  await expect(context).toHaveAttribute('aria-pressed', 'true')
  await audience.click()
  await expect(audience).toHaveAttribute('aria-pressed', 'true')
  await expect(link).not.toHaveAttribute('x1', original!)
  await expect(slide(page)).toHaveAttribute('data-step', '0')
  await page.keyboard.press('PageDown')
  await expect(page.getByRole('button', { name: 'intentions', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'mémoire', exact: true }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'mémoire', exact: true })).toHaveAttribute('aria-pressed', 'true')
})

test('le cycle se répartit au clavier et à la souris en gardant ses invariants', async ({ page }) => {
  const number = slideNumber('09-cycle')
  test.skip(!number, 'Cette édition ne contient pas la scène testée.')
  await page.goto('/#/' + number)
  await expect(page.getByRole('slider')).toHaveCount(3)
  await page.getByRole('slider', { name: 'cadrer' }).focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.getByRole('slider', { name: 'cadrer' })).toHaveAttribute('aria-valuenow', '47')
  await page.keyboard.press('PageDown')
  await expect(page.getByRole('slider')).toHaveCount(4)
  const arc = (await page.getByRole('slider', { name: 'cadrer' }).boundingBox())!
  const chart = (await page.locator('.cycle-art svg').boundingBox())!
  const center = chart.x + chart.width * .5
  const middle = chart.y + chart.height * .5
  const radius = Math.min(chart.width, chart.height) * .355
  const start = Math.PI / 3
  expect(arc.width).toBeGreaterThan(0)
  await page.mouse.move(center + radius * Math.sin(start), middle - radius * Math.cos(start))
  await page.mouse.down()
  const end = start - .65
  await page.mouse.move(center + radius * Math.sin(end), middle - radius * Math.cos(end), { steps: 8 })
  await page.mouse.up()
  await expect(page.getByRole('slider', { name: 'cadrer' })).not.toHaveAttribute('aria-valuenow', '36')
  const values = await page.getByRole('slider').evaluateAll(elements => elements.map(element => Number(element.getAttribute('aria-valuenow'))))
  expect(values.reduce((sum, value) => sum + value, 0)).toBe(100)
  expect(values[1]).toBeLessThan(values[2])
  await expect(page.locator('.cycle-total')).toHaveText('100 %')
  await expect(slide(page)).toHaveAttribute('data-step', '1')
})

test('la pellicule garde la coupe sur la même slide', async ({ page }) => {
  const number = slideNumber('02-rituel-de-la-coupe')
  test.skip(!number, 'Cette édition ne contient pas la scène testée.')
  await page.goto('/#/' + number)
  await page.keyboard.press('PageDown')
  await expect(page.locator('.grease-mark')).toHaveCount(1)
  await page.keyboard.press('PageDown')
  await expect(page.locator('.film-cut')).toHaveCount(1)
  await page.keyboard.press('PageUp')
  await expect(page.locator('.film-cut')).toHaveCount(1)
})

test('le deck se recharge et se parcourt après la coupure réseau', async ({ page, context }) => {
  const number = slideNumber('05-narration-emergente')
  test.skip(!number, 'Cette édition ne contient pas la scène testée.')
  await page.goto('/#/' + number)
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller))
  await context.setOffline(true)
  await page.reload()
  await expect(slide(page)).toHaveAttribute('data-slide', String(number))
  const film = page.getByRole('img', { name: /Photogramme/ })
  await expect(film).toBeVisible()
  expect(await film.evaluate(async (image: HTMLImageElement) => {
    await image.decode()
    return image.naturalWidth
  })).toBe(1920)
  await page.keyboard.press('PageDown')
  await expect(slide(page)).toHaveAttribute('data-step', '1')
  await page.keyboard.press('End')
  await expect(slide(page)).toHaveAttribute('data-slide', String(count))
  await expect(page.locator('audio, video')).toHaveCount(0)
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.fonts.check('500 32px "Newsreader Variable"'))).toBe(true)
})

test('la copie en fichier HTML autonome ouvre les slides hors réseau', async ({ page, context }) => {
  const number = slideNumber('11-ou-est-la-valeur')
  test.skip(!number, 'Cette édition ne contient pas la scène testée.')
  const { pathToFileURL } = await import('node:url')
  await context.setOffline(true)
  await page.goto(pathToFileURL(process.cwd() + '/dist-offline/index.html').href + '#/' + number)
  await expect(slide(page)).toHaveAttribute('data-slide', String(number))
  await expect(page.locator('.chart-cinema')).toHaveCount(0)
  await page.keyboard.press('PageDown')
  await expect(page.locator('.chart-cinema')).toHaveCount(1)
  await expect(page.locator('.chart-software')).toHaveCount(0)
  await page.keyboard.press('PageDown')
  await expect(page.locator('.chart-software')).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'Où est la valeur ?' })).toBeVisible()
  await page.keyboard.press('i')
  await expect(panel(page)).toBeVisible()
})

test('le balayage tactile avance une étape et respecte les nœuds interactifs', async ({ browser }) => {
  const opening = slideNumber('01-qui-decide')
  const network = slideNumber('07-maitrise-contexte')
  test.skip(!opening || !network, 'Cette édition ne contient pas les scènes testées.')
  const context = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true,
    baseURL: 'http://localhost:4173' })
  try {
    const page = await context.newPage()
    const cdp = await context.newCDPSession(page)
    await page.goto('/#/' + opening)
    const box = (await stage(page).boundingBox())!
    const x = box.x + box.width * .73
    const y = box.y + box.height * .53
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x - 130, y }] })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect(slide(page)).toHaveAttribute('data-step', '1')
    await page.goto('/#/' + network)
    const audience = page.getByRole('button', { name: 'public', exact: true })
    await audience.tap()
    await expect(audience).toHaveAttribute('aria-pressed', 'true')
    await expect(slide(page)).toHaveAttribute('data-step', '0')
  } finally {
    await context.close()
  }
})

test('les quatre zones du back-office découvrent la capture une à une', async ({ page }) => {
  const number = slideNumber('06-appareil-de-production')
  test.skip(!number, 'Cette édition ne contient pas la scène testée.')
  await page.goto('/#/' + number)
  await page.keyboard.press('PageDown')
  await expect(page.locator('.office-image')).toBeVisible()
  await expect(page.locator('.office-zone')).toHaveCount(0)
  for (const [index, label] of ['personnages', 'contexte', 'voix', 'règles'].entries()) {
    await page.keyboard.press('PageDown')
    await expect(page.locator('.office-zone')).toHaveCount(index + 1)
    await expect(page.locator('.office-caption').last()).toHaveText(label)
  }
  await page.keyboard.press('PageDown')
  await expect(page.getByRole('heading', { name: 'Fabriquer son propre appareil de production.' })).toBeVisible()
  await expect(page.getByText('Un outil ouvert, pour une expérience ouverte.', { exact: true })).toBeVisible()
})

test('la dernière slide affiche les QR importés et reprend leurs liens dans le contexte', async ({ page }) => {
  const number = slideNumber('12-chaines-de-valeur')
  test.skip(!number, 'Cette édition ne contient pas la scène testée.')
  const deck = await readDeck()
  await page.goto('/#/' + number)
  await expect(page.locator('.qr-pair')).toHaveCount(0)
  for (let step = 0; step < 3; step++) await page.keyboard.press('PageDown')
  const pair = page.locator('.qr-pair')
  await expect(pair.locator('.qr-item')).toHaveCount(2)
  for (const qr of deck.qr) {
    if (qr.url && qr.image) {
      const link = pair.getByRole('link', { name: qr.label })
      await expect(link).toHaveAttribute('href', qr.url)
      await expect(link.locator('img')).toHaveAttribute('src', qr.image)
    } else {
      await expect(pair.locator('.qr-pending').filter({ hasText: qr.label })).toBeVisible()
    }
  }
  await page.keyboard.press('i')
  for (const { label, url } of deck.qr) {
    if (url) await expect(panel(page).getByRole('link', { name: label })).toHaveAttribute('href', url)
  }
})
