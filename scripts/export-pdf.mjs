import { chromium } from '@playwright/test'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const target = process.argv[2] ?? 'dist-offline/qui-decide.pdf'
const browser = await chromium.launch({
  args: ['--use-mock-keychain'],
  executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(pathToFileURL(resolve('dist-offline/index.html')).href + '?print', { waitUntil: 'load' })
  await page.waitForSelector('.print-slide')
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, image => image.decode()))
  })
  await page.pdf({ path: target, preferCSSPageSize: true, printBackground: true })
} finally {
  await browser.close()
}
