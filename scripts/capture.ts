import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { chromium } from 'playwright'

const baseUrl = process.env.SHOT_URL ?? 'http://localhost:5173'
const outDir = join(import.meta.dir, '..', 'screenshots')

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'mobile', width: 390, height: 844 },
] as const

async function warmLazyImages(page: import('playwright').Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>((resolve) => {
      let y = 0
      const step = (): void => {
        y += Math.round(window.innerHeight * 0.8)
        window.scrollTo(0, y)
        if (y < document.body.scrollHeight) {
          window.setTimeout(step, 120)
        } else {
          window.scrollTo(0, 0)
          window.setTimeout(resolve, 400)
        }
      }
      step()
    })
  })
}

await mkdir(outDir, { recursive: true })

const browser = await chromium.launch()

try {
  for (const view of VIEWPORTS) {
    const page = await browser.newPage({
      viewport: { width: view.width, height: view.height },
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference',
    })
    await page.goto(baseUrl, { waitUntil: 'networkidle', timeout: 45_000 })
    await warmLazyImages(page)
    await page.waitForTimeout(700)

    const path = join(outDir, `${view.name}.png`)
    await page.screenshot({ path, fullPage: true })
    console.log(`saved ${path}`)
    await page.close()
  }
} finally {
  await browser.close()
}
