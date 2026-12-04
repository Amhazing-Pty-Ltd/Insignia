// Drive the BUILT app in a real browser: behaviour checks plus screenshots of
// every screen at desktop, phone portrait and phone landscape.
//
//   npm run build
//   npx vite preview --port 4317 --strictPort &
//   BASE=http://localhost:4317 npm run shots      # writes shots/*.png
//
// Exits non-zero on any failed check or page error. Headless checks cannot see
// layout, so look at the pictures before landing anything visual.

import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright') // the container's global install

const BASE = process.env.BASE ?? 'http://localhost:4317'
const OUT = process.env.OUT ?? 'shots'
mkdirSync(OUT, { recursive: true })

let failures = 0
function check(ok, what) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`)
  if (!ok) failures++
}

const VIEWS = [
  { name: 'desktop', viewport: { width: 1280, height: 800 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  { name: 'landscape', viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true },
]

const browser = await chromium.launch()
try {
  for (const view of VIEWS) {
    const ctx = await browser.newContext({ ...view, locale: 'en-AU', deviceScaleFactor: 1 })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(BASE)
    await page.waitForSelector('[data-card]')
    const shot = (n) => page.screenshot({ path: `${OUT}/${view.name}-${n}.png` })
    const open = async (name) => {
      await page.getByRole('button', { name, exact: true }).click()
      await page.getByRole('dialog', { name }).waitFor()
      await page.waitForTimeout(350) // let the modal finish fading in
    }
    const close = async (name) => {
      await page.keyboard.press('Escape')
      await page.getByRole('dialog', { name }).waitFor({ state: 'detached' })
      await page.waitForTimeout(250)
    }

    const stockLeft = async () => Number((await page.getByRole('button', { name: /^Stock, \d+ cards/ }).getAttribute('aria-label')).match(/\d+/)[0])
    const onTable = await page.locator('[data-card]').count()
    const inStock = await stockLeft()
    check(onTable + inStock === 39, `${view.name}: 39 cards dealt (${onTable} on the table, ${inStock} in the stock)`)
    await shot('1-deal')

    // Turn a card from the stock; the waste gains a face-up card.
    const before = await stockLeft()
    await page.getByRole('button', { name: /^Stock, \d+ cards/ }).click()
    const after = await stockLeft()
    check(after === before - 1, `${view.name}: stock turns one card (${before} → ${after})`)

    // Undo puts it back.
    await page.getByRole('button', { name: 'Undo', exact: true }).click()
    const undone = await stockLeft()
    check(undone === before, `${view.name}: undo restores the stock`)

    // Hint highlights something (a move or the stock).
    await page.getByRole('button', { name: 'Hint', exact: true }).click()
    const msg = await page.getByRole('status').innerText()
    check(msg.trim().length > 0, `${view.name}: hint explains itself ("${msg.trim().slice(0, 60)}")`)
    await shot('2-hint')

    // Pick up the last face-up card of the first column: Training mode lights legal targets.
    const top = page.locator('button.card[data-card]').filter({ hasNot: page.locator('.is-down') })
    await top.nth(0).click()
    await page.waitForTimeout(200)
    await shot('3-picked')

    // Rank guide, each view.
    await open('Rank guide')
    await shot('4-guide')
    await page.getByText('Cards', { exact: true }).click()
    await page.waitForTimeout(150)
    await shot('5-guide-cards')
    await close('Rank guide')

    // Settings: switch label modes and look at the table in each.
    for (const mode of ['Standard', 'Insignia only']) {
      await open('Settings')
      await page.getByRole('radiogroup', { name: 'Cards show' }).getByText(mode, { exact: true }).click()
      await close('Settings')
      await shot(`6-${mode.toLowerCase().replace(/\s+/g, '-')}`)
    }

    // Settings and the game survive a reload (IndexedDB).
    const firstFace = await page.locator('button.card[data-card]').last().getAttribute('data-card')
    await page.waitForTimeout(400)
    await page.reload()
    await page.waitForSelector('[data-card]')
    check((await page.locator('.face.mode-insignia').count()) > 0, `${view.name}: label mode persists across reload`)
    check((await page.locator(`[data-card="${firstFace}"]`).count()) === 1, `${view.name}: game persists across reload`)

    await open('Settings')
    await shot('7-settings')
    await close('Settings')

    await open('How to play')
    await shot('8-help')
    await close('How to play')

    check(errors.length === 0, `${view.name}: no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
    await ctx.close()
  }

  // Tall captures of the rank guide for checking every insignia by eye.
  // The modal scrolls inside the viewport, so make the viewport taller than the guide.
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 9000 }, locale: 'en-AU', deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  await page.goto(BASE)
  await page.waitForSelector('[data-card]')
  await page.getByRole('button', { name: 'Rank guide', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  for (const view of ['All ranks', 'Cards']) {
    await page.getByText(view, { exact: true }).click()
    await page.waitForTimeout(400)
    const body = page.locator('.guide')
    await body.screenshot({ path: `${OUT}/sheet-${view.toLowerCase().replace(/\s+/g, '-')}.png` })
  }

  // Every abbreviation must fit its index band at the smallest card sizes in
  // play: 46 px (Veteran deal on a 360 px phone, compact face), 75 px (just
  // under the compact threshold) and 76 px (smallest full face).
  for (const [cw, compact] of [[46, true], [75, true], [76, false], [108, false]]) {
    const overflow = await page.evaluate(
      ([cw, compact]) => {
        const sheet = document.querySelector('.guide-sheet')
        sheet.style.setProperty('--cw', `${cw}px`)
        document.querySelectorAll('.guide-sheet .face').forEach((f) => f.classList.toggle('is-compact', compact))
        return [...document.querySelectorAll('.guide-sheet .face-abbr')]
          .filter((e) => e.scrollWidth > e.clientWidth + 0.5)
          .map((e) => e.textContent)
      },
      [cw, compact],
    )
    check(overflow.length === 0, `abbreviations fit at ${cw}px${compact ? ' (compact)' : ''}${overflow.length ? `: ${overflow.join(', ')} overflow` : ''}`)
  }
  await ctx.close()
} finally {
  await browser.close()
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
