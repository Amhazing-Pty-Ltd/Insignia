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

/** Open the hamburger menu and choose an item (the drawer closes as the item opens). */
/** Every card value's row in the rank guide's Cards view sits on one line: no card wraps under the others. */
async function guideRowsOnOneLine(page) {
  return page.locator('.guide-sheet-row').evaluateAll((rows) =>
    rows.length > 0 && rows.every((r) => {
      const tops = [...r.children].map((c) => Math.round(c.getBoundingClientRect().top))
      return tops.length > 0 && tops.every((t) => t === tops[0])
    }),
  )
}

async function menuItem(page, name) {
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Menu' })
  await drawer.waitFor()
  await drawer.getByRole('button', { name, exact: true }).click()
  await drawer.waitFor({ state: 'detached' })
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
    // These checks are about the game, which never needs the server. Answer the API as a server
    // with accounts switched off, so the run needs no Worker; tools/test/e2e.mjs covers accounts.
    await ctx.route('**/api/**', (route) =>
      route.request().url().endsWith('/api/health')
        ? route.fulfill({ json: { ok: true, app: 'insignia', version: '0.3.0', env: 'shots', accounts: false, google: false, passwordLogin: false } })
        : route.fulfill({ status: 404, json: { error: 'Not found' } }),
    )
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(BASE)
    await page.waitForSelector('[data-card]')
    // The bare address opens the default nation's own address; an unknown one does too, keeping its query.
    check(new URL(page.url()).pathname === '/au', `${view.name}: the bare address opens /au (${new URL(page.url()).pathname})`)
    if (view.name === 'desktop') {
      await page.goto(`${BASE}/zz?x=1`)
      await page.waitForSelector('[data-card]')
      const u = new URL(page.url())
      check(u.pathname + u.search === '/au?x=1', `${view.name}: an unknown nation's address goes to /au with its query (${u.pathname + u.search})`)
    }
    const shot = (n) => page.screenshot({ path: `${OUT}/${view.name}-${n}.png` })
    const open = async (name) => {
      await menuItem(page, name)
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
    check(onTable + inStock === 54, `${view.name}: 54 cards dealt (${onTable} on the table, ${inStock} in the stock)`)
    await shot('1-deal')

    // The top card of each column shows its board over the whole card; only
    // covered cards shrink theirs to fit the peek.
    const shortBoards = await page.evaluate(() =>
      [...document.querySelectorAll('.card:not(.is-down) .face:not(.is-covered)')]
        .filter((f) => {
          const card = f.getBoundingClientRect()
          const board = f.querySelector('.face-upright').getBoundingClientRect()
          return card.bottom - board.bottom > card.width * 0.08
        })
        .map((f) => f.closest('[aria-label]')?.getAttribute('aria-label')),
    )
    check(shortBoards.length === 0, `${view.name}: uncovered boards fill their cards${shortBoards.length ? `: ${shortBoards.join('; ')} fall short` : ''}`)

    // Only the top edge of a card carries the service colour: a coloured side or
    // foot read as one more rank stripe (the RAAF's light blue under a Flying
    // Officer's lace). The other three edges are the same neutral frame.
    const framed = await page.evaluate(() => {
      const faces = [...document.querySelectorAll('.card:not(.is-down) .face')]
      const edges = new Set(faces.flatMap((f) => { const cs = getComputedStyle(f); return [cs.borderLeftColor, cs.borderRightColor, cs.borderBottomColor] }))
      const tops = new Set(faces.map((f) => getComputedStyle(f).borderTopColor))
      return { edges: [...edges], tops: tops.size }
    })
    check(framed.edges.length === 1 && framed.tops >= 2, `${view.name}: cards wear a neutral frame with a service band on top (${framed.edges.join(', ')}; ${framed.tops} top colours)`)

    // A hovered toolbar icon must stay visible against its hover background
    // (light mode once painted a near-white wash behind a near-white icon).
    if (view.name === 'desktop') {
      const tool = page.getByRole('button', { name: 'Hint', exact: true })
      await tool.hover()
      await page.waitForTimeout(250)
      const hover = await tool.evaluate((el) => {
        const rgb = (c) => c.match(/[\d.]+/g).map(Number)
        const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0)
        const header = rgb(getComputedStyle(el.closest('header') ?? document.body).backgroundColor)
        const [r, g, b, a = 1] = rgb(getComputedStyle(el).backgroundColor)
        const bg = [r, g, b].map((v, i) => v * a + header[i] * (1 - a))
        const fg = rgb(getComputedStyle(el).color)
        const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x)
        return (hi + 0.05) / (lo + 0.05)
      })
      check(hover >= 3, `${view.name}: hovered toolbar icon contrast ${hover.toFixed(1)}:1 (needs 3:1)`)
      await page.mouse.move(0, 0)
    }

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
    // The solver looks for a winning line first (in a worker), then the hint shows.
    await page.waitForFunction(() => { const t = document.querySelector('[role="status"]')?.textContent ?? ''; return t.trim() && !t.includes('Looking for a winning line') })
    const msg = await page.getByRole('status').innerText()
    check(msg.trim().length > 0, `${view.name}: hint explains itself ("${msg.trim().slice(0, 60)}")`)
    // The message is a toast at the foot of the screen, not a bar under the header.
    const toast = page.locator('.toast.is-shown')
    await toast.waitFor()
    await page.waitForTimeout(250)
    const [tb, hb] = [await toast.boundingBox(), await page.locator('header.bar').boundingBox()]
    const vh = page.viewportSize().height
    if (vh <= 500) {
      // A phone on its side: the toast sits in the header's empty middle, over no card.
      const covered = await page.evaluate((t) => [...document.querySelectorAll('[data-card]')].some((c) => { const r = c.getBoundingClientRect(); return r.bottom > t.y && r.top < t.y + t.height && r.right > t.x && r.left < t.x + t.width }), tb)
      check(tb.y + tb.height <= hb.y + hb.height + 1 && !covered, `${view.name}: hint shows as a toast in the header, over no card`)
      const sb = await page.locator('.score').boundingBox()
      check(tb.x + tb.width <= sb.x, `${view.name}: the header toast clears the score (toast ends ${Math.round(tb.x + tb.width)}, score starts ${Math.round(sb.x)})`)
    } else {
      check(tb.y > hb.y + hb.height && tb.y + tb.height <= vh && tb.y > vh / 2, `${view.name}: hint shows as a toast at the foot of the screen (top ${Math.round(tb.y)} of ${vh})`)
    }
    await shot('2-hint')
    await toast.getByRole('button', { name: 'Dismiss message', exact: true }).click()
    await page.locator('.toast.is-shown').waitFor({ state: 'detached' })
    check((await page.getByRole('status').innerText()).trim() === msg.trim(), `${view.name}: dismissing the toast keeps the text in the live region`)

    // The menu is a left drawer behind the hamburger; the header keeps only play.
    const headerButtons = await page.locator('header.bar').getByRole('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
    check(headerButtons.join(',') === 'Menu,Undo,Hint,Account: sign in', `${view.name}: header holds Menu, Undo, Hint and the account icon (${headerButtons.join(', ')})`)
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await page.getByRole('dialog', { name: 'Menu' }).waitFor()
    await page.waitForTimeout(350)
    await shot('2b-menu')
    await page.keyboard.press('Escape')
    await page.getByRole('dialog', { name: 'Menu' }).waitFor({ state: 'detached' })
    await page.waitForTimeout(250)

    // Pick up the last face-up card of the first column: Training mode lights legal targets.
    const top = page.locator('button.card[data-card]').filter({ hasNot: page.locator('.is-down') })
    await top.nth(0).click()
    await page.waitForTimeout(200)
    await shot('3-picked')

    // A change of mind: a tap on the bare table, or Escape, puts the card down
    // without a move (and, once mistakes count, without a mistake).
    const movesBefore = await page.locator('.score').getAttribute('aria-label')
    const felt = await page.locator('main.felt').boundingBox()
    await page.mouse.click(felt.x + felt.width - 4, felt.y + felt.height - 4)
    await page.waitForTimeout(150)
    const downByTap = (await page.locator('button.card.is-selected').count()) === 0 && (await page.getByRole('status').innerText()).startsWith('Put down.')
    await top.nth(0).click()
    await page.waitForTimeout(150)
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
    const downByKey = (await page.locator('button.card.is-selected').count()) === 0
    const movesAfter = await page.locator('.score').getAttribute('aria-label')
    check(downByTap && downByKey && movesBefore === movesAfter, `${view.name}: tapping the table or pressing Escape puts a picked-up card down, with no move made`)
    await top.nth(0).click()
    await page.waitForTimeout(200)

    // Rank guide, each view.
    await open('Rank guide')
    await shot('4-guide')
    await page.getByText('Cards', { exact: true }).click()
    await page.waitForTimeout(150)
    check(await guideRowsOnOneLine(page), `${view.name}: every row of the rank guide's Cards view fits on one line`)
    await shot('5-guide-cards')
    await close('Rank guide')

    check((await page.locator('.face.orient-vertical').count()) > 0 && (await page.locator('.face.orient-horizontal').count()) === 0, `${view.name}: rank boards stand upright by default`)

    // Settings: switch label modes and look at the table in each.
    for (const mode of ['Standard', 'Insignia only']) {
      await open('Settings')
      await page.getByRole('radiogroup', { name: 'Cards show' }).getByText(mode, { exact: true }).click()
      await close('Settings')
      await shot(`6-${mode.toLowerCase().replace(/\s+/g, '-')}`)
    }

    // Insignia only: tapping the picked-up card again puts it down; nothing moves by itself.
    {
      const card = page.locator('button.card[data-card]').filter({ hasNot: page.locator('.is-down') }).last()
      const was = await page.locator('.score').getAttribute('aria-label')
      await card.click()
      await page.waitForTimeout(120)
      await card.click()
      await page.waitForTimeout(250)
      const said = (await page.getByRole('status').innerText()).trim()
      check((await page.locator('.score').getAttribute('aria-label')) === was && said.startsWith('Put down.'), `${view.name}: in Insignia only a second tap puts the card down and moves nothing`)
    }

    // Horizontal boards, in Training mode so the whole face shows.
    await open('Settings')
    await page.getByRole('radiogroup', { name: 'Cards show' }).getByText('Training', { exact: true }).click()
    await page.getByRole('radiogroup', { name: 'Rank board' }).getByText('Horizontal', { exact: true }).click()
    await close('Settings')
    check((await page.locator('.face.orient-horizontal').count()) > 0 && (await page.locator('.face.orient-vertical').count()) === 0, `${view.name}: Horizontal lays the boards on their side`)
    await shot('6-horizontal')

    // A double-click moves one card at most. It used to move the card, then the
    // card the move uncovered, because the browser's dblclick came after the two taps.
    {
      const moves = async () => Number((await page.locator('.score').getAttribute('aria-label')).match(/\d+/)[0])
      const was = await moves()
      await page.locator('button.card[data-card]').filter({ hasNot: page.locator('.is-down') }).last().dblclick()
      await page.waitForTimeout(400)
      const now = await moves()
      check(now - was <= 1, `${view.name}: a double-click makes at most one move (${was} → ${now})`)
      if (now > was) {
        await page.getByRole('button', { name: 'Undo', exact: true }).click()
        await page.waitForTimeout(250)
      }
    }

    // Settings and the game survive a reload (IndexedDB).
    const firstFace = await page.locator('button.card[data-card]').last().getAttribute('data-card')
    await page.waitForTimeout(400)
    await page.reload()
    await page.waitForSelector('[data-card]')
    check((await page.locator('.face.mode-full.orient-horizontal').count()) > 0, `${view.name}: label mode and board setting persist across reload`)
    check((await page.locator(`[data-card="${firstFace}"]`).count()) === 1, `${view.name}: game persists across reload`)

    await open('Settings')
    await shot('7-settings')
    await close('Settings')

    await open('How to play')
    await shot('8-help')
    await close('How to play')

    // New game screen: a single-service deal, then Custom with draw three.
    {
      const dlg = page.getByRole('dialog', { name: 'New game' })
      await open('New game')
      check(
        (await dlg.getByRole('radio', { name: 'Trained', exact: true }).getAttribute('aria-checked')) === 'true',
        `${view.name}: a new player's game is Trained, tri-service`,
      )
      await shot('9-new-game')
      await dlg.getByRole('radiogroup', { name: 'Services' }).getByText('Navy', { exact: true }).click()
      await dlg.getByRole('radio', { name: 'Standard', exact: true }).click()
      await dlg.getByRole('button', { name: 'Deal', exact: true }).click()
      await dlg.waitFor({ state: 'detached' })
      // The deal comes from the solver worker: one it has proved winnable, and rated.
      await page.waitForFunction(() => /A winnable deal, rated (easy|medium|hard)\./.test(document.querySelector('[role="status"]')?.textContent ?? ''), null, { timeout: 10_000 })
      check(true, `${view.name}: the new deal is one the solver proved winnable, rated`)
      await page.waitForTimeout(700)
      const ids = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')))
      const cols = await page.locator('.slot.column').count()
      check(ids.length + (await stockLeft()) === 72 && cols === 7, `${view.name}: Navy at Standard deals 72 cards in 7 columns (${ids.length} + stock, ${cols} columns)`)
      check(ids.every((id) => /^navy-\d+-[shdc]$/.test(id)), `${view.name}: every card is a Navy rank in a playing-card suit`)
      check((await page.getByRole('button', { name: /^(Spades|Hearts|Diamonds|Clubs) pile$/ }).count()) === 4, `${view.name}: four suit piles`)
      check((await page.locator('.face-pip').count()) > 0, `${view.name}: the cards show their suit`)
      await shot('9b-navy')

      // Deal again, at the top of the new game screen, deals the same game with no choosing.
      await open('New game')
      check(/Same again\s*Standard, Navy/.test(await dlg.locator('.deal-again').innerText()), `${view.name}: the new game screen offers the last game again at the top`)
      await shot('9a-deal-again')
      const navyBefore = ids.join(',')
      await dlg.getByRole('button', { name: 'Deal again', exact: true }).click()
      await dlg.waitFor({ state: 'detached' })
      await page.waitForFunction(() => /Standard, Navy\. A winnable deal/.test(document.querySelector('[role="status"]')?.textContent ?? ''), null, { timeout: 10_000 })
      await page.waitForTimeout(700)
      const again = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')))
      check(again.every((id) => /^navy-/.test(id)) && (await page.locator('.slot.column').count()) === 7 && again.join(',') !== navyBefore, `${view.name}: Deal again deals a fresh Navy game at Standard`)

      await open('New game')
      check(
        (await dlg.getByRole('radio', { name: 'Standard', exact: true }).getAttribute('aria-checked')) === 'true',
        `${view.name}: the new game screen remembers the last level`,
      )
      await dlg.getByRole('radiogroup', { name: 'Services' }).getByText('Tri-service', { exact: true }).click()
      await dlg.getByRole('radio', { name: 'Custom', exact: true }).click()
      await dlg.getByRole('radiogroup', { name: 'Turn from the stock' }).getByText('Three cards', { exact: true }).click()
      await page.waitForTimeout(250)
      await shot('9c-custom')
      await dlg.getByRole('button', { name: 'Deal', exact: true }).click()
      await dlg.waitFor({ state: 'detached' })
      await page.waitForTimeout(700)
      await page.getByRole('button', { name: /^Stock, \d+ cards: turn three over/ }).click()
      await page.waitForTimeout(500)
      // The waste is the cards on the top row left of the first suit pile, other than the stock.
      const fanned = async () => {
        const stock = await page.locator('.slot.stock').boundingBox()
        const pile = await page.locator('.slot.foundation').first().boundingBox()
        const boxes = await page.locator('button.card[data-card]').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()))
        return boxes.filter((b) => Math.abs(b.y - stock.y) < 2 && b.x > stock.x + 4 && b.x + b.width <= pile.x + 1).map((b) => Math.round(b.x))
      }
      const xs = await fanned()
      check(xs.length === 3 && new Set(xs).size === 3, `${view.name}: draw three fans three waste cards (${xs.join(', ')})`)
      await shot('9d-draw-three')
      await page.waitForTimeout(400)
      await page.reload()
      await page.waitForSelector('[data-card]')
      await page.waitForTimeout(400)
      check((await fanned()).length === 3, `${view.name}: a draw-three game reloads as draw three`)
    }

    // Playing cards, from the menu: classic patience with an ordinary deck.
    await menuItem(page, 'Playing cards')
    await page.waitForFunction(() => /^Playing cards\./.test((document.querySelector('[role="status"]')?.textContent ?? '').trim()), null, { timeout: 10_000 })
    await page.waitForTimeout(700)
    {
      const ids = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')))
      const cols = await page.locator('.slot.column').count()
      check(ids.length + (await stockLeft()) === 52 && cols === 7 && ids.every((id) => /^card-\d+-[shdc]$/.test(id)), `${view.name}: Playing cards deals 52 ordinary cards in 7 columns (${ids.length} + stock)`)
      check((await page.locator('.face-plain').count()) === 7 && (await page.locator('.face-plain .face-abbr, .face-plain svg:not(.plain-art, .plain-art svg)').count()) === 0, `${view.name}: the faces are plain cards, no rank boards`)
      // Ace to 10 carry as many pips as their value; Jack, Queen and King a framed court figure.
      const art = await page.locator('[data-card]').evaluateAll((els) =>
        els
          .filter((e) => e.querySelector('.plain-art'))
          .map((e) => {
            const v = Number(e.getAttribute('data-card').split('-')[1])
            const svg = e.querySelector('.plain-art')
            return { v, ok: v > 10 ? svg.querySelectorAll(':scope > g > rect').length === 1 : svg.querySelectorAll(':scope > g').length === v }
          }),
      )
      check(art.length === 7 && art.every((a) => a.ok), `${view.name}: Playing cards show the traditional pips or a court figure (${art.map((a) => a.v + (a.ok ? '' : '!')).join(', ')})`)
      const label = await page.locator('[data-card]').last().getAttribute('aria-label')
      check(/^(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Jack|Queen|King) of (Spades|Hearts|Diamonds|Clubs)/.test(label), `${view.name}: cards are named as playing cards ("${label}")`)
      await shot('10-playing-cards')
      // The new game screen offers it again, and starts its choices at a rank game.
      await open('New game')
      check(/Same again\s*Playing cards/.test(await page.getByRole('dialog', { name: 'New game' }).locator('.deal-again').innerText()), `${view.name}: New game offers Playing cards again`)
      await close('New game')
    }

    // History: the games left for new deals above are on it, with the weekly trend.
    await menuItem(page, 'History')
    {
      const dlg = page.getByRole('dialog', { name: 'History' })
      await dlg.waitFor()
      await page.waitForTimeout(400)
      const games = await dlg.locator('.history-game').count()
      const weeks = await dlg.locator('.history-weeks tbody tr').count()
      check(games >= 1 && weeks === 8, `${view.name}: History lists the games played (${games}) and eight weeks`)
      check(/\bleft\b/i.test(await dlg.locator('.history-game').first().innerText()), `${view.name}: a game left for a new deal shows as Left`)
      await shot('11-history')
      await page.keyboard.press('Escape')
      await dlg.waitFor({ state: 'detached' })
    }

    check(errors.length === 0, `${view.name}: no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
    await ctx.close()
  }

  // The United Kingdom's deck at its own address: four suits of sixteen, at
  // Trained (six columns), on a phone and a desktop.
  for (const view of VIEWS.slice(0, 2)) {
    const ctx = await browser.newContext({ ...view, locale: 'en-GB', deviceScaleFactor: 1 })
    await ctx.route('**/api/**', (route) =>
      route.request().url().endsWith('/api/health')
        ? route.fulfill({ json: { ok: true, app: 'insignia', version: '0.3.0', env: 'shots', accounts: false, google: false, passwordLogin: false } })
        : route.fulfill({ status: 404, json: { error: 'Not found' } }),
    )
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(`${BASE}/uk`)
    await page.waitForSelector('[data-card]')
    check(new URL(page.url()).pathname === '/uk', `uk ${view.name}: /uk stays on the UK deck`)
    const onTable = await page.locator('[data-card]').count()
    const inStock = Number((await page.getByRole('button', { name: /^Stock, \d+ cards/ }).getAttribute('aria-label')).match(/\d+/)[0])
    const cols = await page.locator('.slot.column').count()
    check(onTable + inStock === 64 && cols === 6, `uk ${view.name}: 64 cards dealt in 6 columns (${onTable} + ${inStock}, ${cols} columns)`)
    const ids = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')))
    check(ids.every((id) => /^(rn|rm|ba|raf)-\d+$/.test(id)), `uk ${view.name}: every card is a UK rank (${ids.slice(0, 3).join(', ')}…)`)
    await page.screenshot({ path: `${OUT}/uk-${view.name}-1-deal.png` })
    await menuItem(page, 'New game')
    const dlg = page.getByRole('dialog', { name: 'New game' })
    await dlg.waitFor()
    await page.waitForTimeout(350)
    const services = await dlg.getByRole('radiogroup', { name: 'Services' }).innerText()
    check(/All four services/.test(services) && /Royal Marines|Marines/.test(services), `uk ${view.name}: the new game screen offers all four services and each alone (${services.replace(/\s+/g, ' ')})`)
    const fits = await dlg.getByRole('radiogroup', { name: 'Services' }).evaluate((el) => {
      const box = el.getBoundingClientRect()
      const panel = el.closest('.mantine-Modal-body')?.getBoundingClientRect() ?? box
      return [...el.querySelectorAll('label')].every((l) => {
        const r = l.getBoundingClientRect()
        return r.left >= panel.left - 1 && r.right <= panel.right + 1 && l.scrollWidth <= l.clientWidth + 1
      })
    })
    check(fits, `uk ${view.name}: every Services choice shows in full inside the dialog`)
    await page.screenshot({ path: `${OUT}/uk-${view.name}-2-new-game.png` })
    await page.keyboard.press('Escape')
    await dlg.waitFor({ state: 'detached' })
    await menuItem(page, 'Rank guide')
    await page.getByRole('dialog', { name: 'Rank guide' }).waitFor()
    await page.waitForTimeout(350)
    await page.getByText('Cards', { exact: true }).click()
    await page.waitForTimeout(150)
    check(await guideRowsOnOneLine(page), `uk ${view.name}: every row of the rank guide's Cards view fits on one line (four suits)`)
    await page.screenshot({ path: `${OUT}/uk-${view.name}-3-guide-cards.png` })
    await page.keyboard.press('Escape')
    check(errors.length === 0, `uk ${view.name}: no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
    await ctx.close()
  }

  // Chile's deck at its own address: three suits of eighteen, so it deals like
  // Australia (five columns at Trained). Spanish names, accents and ordinals.
  for (const view of VIEWS.slice(0, 2)) {
    const ctx = await browser.newContext({ ...view, locale: 'es-CL', deviceScaleFactor: 1 })
    await ctx.route('**/api/**', (route) =>
      route.request().url().endsWith('/api/health')
        ? route.fulfill({ json: { ok: true, app: 'insignia', version: '0.3.0', env: 'shots', accounts: false, google: false, passwordLogin: false } })
        : route.fulfill({ status: 404, json: { error: 'Not found' } }),
    )
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(`${BASE}/cl`)
    await page.waitForSelector('[data-card]')
    check(new URL(page.url()).pathname === '/cl', `cl ${view.name}: /cl stays on the Chilean deck`)
    const onTable = await page.locator('[data-card]').count()
    const inStock = Number((await page.getByRole('button', { name: /^Stock, \d+ cards/ }).getAttribute('aria-label')).match(/\d+/)[0])
    const cols = await page.locator('.slot.column').count()
    check(onTable + inStock === 54 && cols === 5, `cl ${view.name}: 54 cards dealt in 5 columns (${onTable} + ${inStock}, ${cols} columns)`)
    const ids = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')))
    check(ids.every((id) => /^(ach|ech|fach)-\d+$/.test(id)), `cl ${view.name}: every card is a Chilean rank (${ids.slice(0, 3).join(', ')}…)`)
    check(
      (await page.getByText('Ejército', { exact: true }).count()) > 0,
      `cl ${view.name}: the service piles are named in Spanish (Armada, Ejército, FACh)`,
    )
    await page.screenshot({ path: `${OUT}/cl-${view.name}-1-deal.png` })
    await menuItem(page, 'New game')
    const dlg = page.getByRole('dialog', { name: 'New game' })
    await dlg.waitFor()
    await page.waitForTimeout(350)
    const services = await dlg.getByRole('radiogroup', { name: 'Services' }).innerText()
    check(/Tri-service/.test(services) && /Armada/.test(services) && /Ejército/.test(services) && /FACh/.test(services), `cl ${view.name}: the new game screen offers tri-service and each service alone (${services.replace(/\s+/g, ' ')})`)
    // Each choice must show in full: inside the dialog, inside the control (which clips what overflows it), and not cut itself.
    const fitsIn = (name) =>
      dlg.getByRole('radiogroup', { name }).evaluate((el) => {
        const panel = el.closest('.mantine-Modal-body')?.getBoundingClientRect() ?? el.getBoundingClientRect()
        const box = el.getBoundingClientRect()
        return el.scrollWidth <= el.clientWidth + 1 && [...el.querySelectorAll('label')].every((l) => {
          const r = l.getBoundingClientRect()
          return r.left >= Math.max(panel.left, box.left) - 1 && r.right <= Math.min(panel.right, box.right) + 1 && l.scrollWidth <= l.clientWidth + 1
        })
      })
    check(await fitsIn('Services'), `cl ${view.name}: every Services choice shows in full inside the dialog`)
    const countries = await dlg.getByRole('radiogroup', { name: 'Country' }).innerText()
    check(/Chile/.test(countries), `cl ${view.name}: Chile is a Country choice (${countries.replace(/\s+/g, ' ')})`)
    check(await fitsIn('Country'), `cl ${view.name}: every Country choice shows in full inside the dialog`)
    const hint = await dlg.getByText(/on the way/).innerText()
    check(!/Chile/.test(hint) && /Canada/.test(hint), `cl ${view.name}: Chile is no longer "on the way" (${hint})`)
    await page.screenshot({ path: `${OUT}/cl-${view.name}-2-new-game.png` })
    await page.keyboard.press('Escape')
    await dlg.waitFor({ state: 'detached' })
    await menuItem(page, 'Rank guide')
    const guide = page.getByRole('dialog', { name: 'Rank guide' })
    await guide.waitFor()
    await page.waitForTimeout(350)
    await page.getByText('All ranks', { exact: true }).click()
    await page.waitForTimeout(150)
    for (const name of ['Teniente 1°', 'Capitán de Navío', 'General de Ejército', 'Comandante de Escuadrilla', 'Alférez']) {
      check((await guide.getByText(name, { exact: true }).count()) > 0, `cl ${view.name}: the rank guide writes "${name}" with its accent or ordinal`)
    }
    // Chile's three OF-1 rows: the All ranks row for OF-1 names cards 8, 9 and 10, not "not in the deck".
    const of1 = guide.getByRole('region', { name: 'OF-1' })
    check((await of1.locator('.guide-card').allInnerTexts()).join(' ') === '8 9 10' && (await of1.locator('.guide-out').count()) === 0, `cl ${view.name}: the OF-1 row carries cards 8, 9 and 10`)
    await page.getByText('Cards', { exact: true }).click()
    await page.waitForTimeout(150)
    check(await guideRowsOnOneLine(page), `cl ${view.name}: every row of the rank guide's Cards view fits on one line (three suits)`)
    await page.screenshot({ path: `${OUT}/cl-${view.name}-3-guide-cards.png` })
    await page.keyboard.press('Escape')
    check(errors.length === 0, `cl ${view.name}: no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
    await ctx.close()
  }

  // New Zealand's deck at its own address: three suits of fifteen (45 cards),
  // so it deals like Australia; the Kings are three-star, the crowns St Edward's.
  for (const view of VIEWS.slice(0, 2)) {
    const ctx = await browser.newContext({ ...view, locale: 'en-NZ', deviceScaleFactor: 1 })
    await ctx.route('**/api/**', (route) =>
      route.request().url().endsWith('/api/health')
        ? route.fulfill({ json: { ok: true, app: 'insignia', version: '0.3.0', env: 'shots', accounts: false, google: false, passwordLogin: false } })
        : route.fulfill({ status: 404, json: { error: 'Not found' } }),
    )
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.goto(`${BASE}/nz`)
    await page.waitForSelector('[data-card]')
    check(new URL(page.url()).pathname === '/nz', `nz ${view.name}: /nz stays on the New Zealand deck`)
    const onTable = await page.locator('[data-card]').count()
    const inStock = Number((await page.getByRole('button', { name: /^Stock, \d+ cards/ }).getAttribute('aria-label')).match(/\d+/)[0])
    const cols = await page.locator('.slot.column').count()
    check(onTable + inStock === 45 && cols === 5, `nz ${view.name}: 45 cards dealt in 5 columns (${onTable} + ${inStock}, ${cols} columns)`)
    const ids = await page.locator('[data-card]').evaluateAll((els) => els.map((e) => e.getAttribute('data-card')))
    check(ids.every((id) => /^(rnzn|nza|rnzaf)-\d+$/.test(id)), `nz ${view.name}: every card is a New Zealand rank (${ids.slice(0, 3).join(', ')}…)`)
    const values = ids.map((id) => Number(id.split('-').pop()))
    check(values.every((v) => v >= 1 && v <= 15), `nz ${view.name}: card values run 1 to 15`)
    await page.screenshot({ path: `${OUT}/nz-${view.name}-1-deal.png` })
    await menuItem(page, 'New game')
    const dlg = page.getByRole('dialog', { name: 'New game' })
    await dlg.waitFor()
    await page.waitForTimeout(350)
    const services = await dlg.getByRole('radiogroup', { name: 'Services' }).innerText()
    check(/Tri-service/.test(services) && /Navy/.test(services) && /Army/.test(services) && /Air Force/.test(services), `nz ${view.name}: the new game screen offers tri-service and each service alone (${services.replace(/\s+/g, ' ')})`)
    const fitsIn = (name) =>
      dlg.getByRole('radiogroup', { name }).evaluate((el) => {
        const panel = el.closest('.mantine-Modal-body')?.getBoundingClientRect() ?? el.getBoundingClientRect()
        const box = el.getBoundingClientRect()
        return el.scrollWidth <= el.clientWidth + 1 && [...el.querySelectorAll('label')].every((l) => {
          const r = l.getBoundingClientRect()
          return r.left >= Math.max(panel.left, box.left) - 1 && r.right <= Math.min(panel.right, box.right) + 1 && l.scrollWidth <= l.clientWidth + 1
        })
      })
    const countries = await dlg.getByRole('radiogroup', { name: 'Country' }).innerText()
    check(/New Zealand/.test(countries), `nz ${view.name}: New Zealand is a Country choice (${countries.replace(/\s+/g, ' ')})`)
    check(await fitsIn('Country'), `nz ${view.name}: every Country choice shows in full inside the dialog (four countries)`)
    const hint = await dlg.getByText(/on the way/).innerText()
    check(!/New Zealand/.test(hint) && /Canada/.test(hint), `nz ${view.name}: New Zealand is no longer "on the way" (${hint})`)
    check(/Only a three-star officer fills an empty column/.test(await dlg.getByRole('radio', { name: 'Trained', exact: true }).innerText()), `nz ${view.name}: Trained's help says a three-star officer fills an empty column`)
    await page.screenshot({ path: `${OUT}/nz-${view.name}-2-new-game.png` })
    await dlg.getByRole('radio', { name: 'Custom', exact: true }).click()
    await page.waitForTimeout(250)
    const empty = await dlg.getByRole('radiogroup', { name: 'An empty column takes' }).innerText()
    check(/A three-star only/.test(empty) && !/four-star/.test(empty), `nz ${view.name}: Custom offers "A three-star only" (${empty.replace(/\s+/g, ' ')})`)
    await page.keyboard.press('Escape')
    await dlg.waitFor({ state: 'detached' })
    await menuItem(page, 'How to play')
    const help = page.getByRole('dialog', { name: 'How to play' })
    await help.waitFor()
    const helpText = await help.innerText()
    check(/Only a three-star officer \(Vice Admiral, Lieutenant General, Air Marshal\)/.test(helpText) && !/four-star|Air Chief Marshal/.test(helpText), `nz ${view.name}: How to play names the three-star Kings`)
    await page.keyboard.press('Escape')
    await help.waitFor({ state: 'detached' })
    await menuItem(page, 'Rank guide')
    const guide = page.getByRole('dialog', { name: 'Rank guide' })
    await guide.waitFor()
    await page.waitForTimeout(350)
    check(/King \(three-star\)/.test(await guide.innerText()), `nz ${view.name}: the rank guide calls the King three-star`)
    await page.getByText('All ranks', { exact: true }).click()
    await page.waitForTimeout(150)
    for (const name of ['Leading Aviator Classification', 'Warrant Officer Class One', 'Air Vice Marshal', 'Ensign']) {
      check((await guide.getByText(name, { exact: true }).count()) > 0, `nz ${view.name}: the rank guide lists "${name}"`)
    }
    const of1 = guide.getByRole('region', { name: 'OF-1' })
    check((await of1.locator('.guide-card').allInnerTexts()).join(' ') === '7 8' && (await of1.locator('.guide-out').count()) === 0, `nz ${view.name}: the OF-1 row carries cards 7 and 8`)
    check((await guide.getByRole('region', { name: 'OR-8' }).locator('.guide-out').count()) === 1, `nz ${view.name}: OR-8 (Warrant Officer Class Two) is "not in the deck"`)
    // Every crown is the St Edward's: its arches dip to the orb.
    const crowns = await guide.locator('path').evaluateAll((els) => ({
      edward: els.filter((e) => e.getAttribute('d')?.startsWith('M12,68 Q12,28 31,27')).length,
      tudor: els.filter((e) => e.getAttribute('d') === 'M12,68 Q12,24 50,24 Q88,24 88,68').length,
    }))
    check(crowns.edward > 0 && crowns.tudor === 0, `nz ${view.name}: every crown in the guide is the St Edward's (${crowns.edward} St Edward's, ${crowns.tudor} Tudor)`)
    await page.getByText('Cards', { exact: true }).click()
    await page.waitForTimeout(150)
    check(await guideRowsOnOneLine(page), `nz ${view.name}: every row of the rank guide's Cards view fits on one line (three suits)`)
    await page.screenshot({ path: `${OUT}/nz-${view.name}-3-guide-cards.png` })
    await page.keyboard.press('Escape')
    check(errors.length === 0, `nz ${view.name}: no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
    await ctx.close()
  }

  // Small phones (360 px, a common Android width): every New game choice shows
  // in full for every nation, and How to play names the nation's own ranks.
  for (const nation of ['au', 'uk', 'cl', 'nz']) {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 })
    await ctx.route('**/api/**', (route) =>
      route.request().url().endsWith('/api/health')
        ? route.fulfill({ json: { ok: true, app: 'insignia', version: '0.3.0', env: 'shots', accounts: false, google: false, passwordLogin: false } })
        : route.fulfill({ status: 404, json: { error: 'Not found' } }),
    )
    const page = await ctx.newPage()
    await page.goto(`${BASE}/${nation}`)
    await page.waitForSelector('[data-card]')
    await menuItem(page, 'New game')
    const dlg = page.getByRole('dialog', { name: 'New game' })
    await dlg.waitFor()
    await page.waitForTimeout(350)
    for (const name of ['Services', 'Country']) {
      const fits = await dlg.getByRole('radiogroup', { name }).evaluate((el) => {
        const panel = el.closest('.mantine-Modal-body')?.getBoundingClientRect() ?? el.getBoundingClientRect()
        const box = el.getBoundingClientRect()
        return el.scrollWidth <= el.clientWidth + 1 && [...el.querySelectorAll('label')].every((l) => {
          const r = l.getBoundingClientRect()
          return r.left >= Math.max(panel.left, box.left) - 1 && r.right <= Math.min(panel.right, box.right) + 1 && l.scrollWidth <= l.clientWidth + 1
        })
      })
      check(fits, `${nation} small phone: every ${name} choice shows in full at 360 px`)
    }
    await page.screenshot({ path: `${OUT}/${nation}-small-new-game.png` })
    await page.keyboard.press('Escape')
    await menuItem(page, 'How to play')
    const howto = page.getByRole('dialog', { name: 'How to play' })
    await howto.waitFor()
    const text = await howto.innerText()
    const own = { au: /A Navy Lieutenant can sit on an Army Major or an Air Force Squadron Leader, but not on a Navy Lieutenant Commander\./, uk: /Royal Marines|Marines Major/, cl: /Armada Teniente 1° can sit on an Ejército Mayor/, nz: /A Navy Lieutenant can sit on an Army Major or an Air Force Squadron Leader, but not on a Navy Lieutenant Commander\./ }[nation]
    const kings = { au: /\(Admiral, General, Air Chief Marshal\)/, uk: /\(Admiral, General, Air Chief Marshal\)/, cl: /\(Almirante, General de Ejército, General del Aire\)/, nz: /Only a three-star officer \(Vice Admiral, Lieutenant General, Air Marshal\)/ }[nation]
    check(own.test(text) && kings.test(text) && (nation !== 'cl' || !/Squadron Leader|Air Chief Marshal/.test(text)) && (nation !== 'nz' || !/four-star|Air Chief Marshal/.test(text)), `${nation}: How to play names the nation's own ranks`)
    await ctx.close()
  }

  // Tall captures of the rank guide for checking every insignia by eye, for each nation.
  // The modal scrolls inside the viewport, so make the viewport taller than the guide.
  for (const nation of ['au', 'uk', 'cl', 'nz']) {
  const tag = nation === 'au' ? '' : `${nation}-`
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 9000 }, locale: 'en-AU', deviceScaleFactor: 2 })
  const page = await ctx.newPage()
  await page.goto(`${BASE}/${nation}`)
  await page.waitForSelector('[data-card]')
  await menuItem(page, 'Rank guide')
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  for (const view of ['All ranks', 'Cards']) {
    await page.getByText(view, { exact: true }).click()
    await page.waitForTimeout(400)
    if (view === 'All ranks') {
      // The name at the foot of each full board ("NEW ZEALAND") fits across it (board space is 100 wide, the cloth 94).
      const wide = await page.locator('.guide svg[viewBox="0 0 100 250"] text').evaluateAll((ts) => [...new Set(ts.filter((t) => t.getComputedTextLength() > 92).map((t) => `${t.textContent} ${t.getComputedTextLength().toFixed(1)}`))])
      check(wide.length === 0, `${nation} every board's name fits across its board${wide.length ? `: ${wide.join(', ')} too wide` : ''}`)
    }
    const body = page.locator('.guide')
    await body.screenshot({ path: `${OUT}/${tag}sheet-${view.toLowerCase().replace(/\s+/g, '-')}.png` })
  }

  // Every badge on a COVERED card must end inside the part that still shows
  // (the app's own peek fraction, published on the sheet), at every card size
  // in play. A covered card always lies its board sideways, so this runs on
  // the sideways sheet below; uncovered upright cards fill the whole card.
  const boardsFit = async (orientation) => {
    for (const [cw, compact] of [[46, true], [75, true], [76, false], [108, false]]) {
      const cut = await page.evaluate(
        ([cw, compact]) => {
          const sheet = document.querySelector('.guide-sheet')
          sheet.style.setProperty('--cw', `${cw}px`)
          document.querySelectorAll('.guide-sheet .face').forEach((f) => {
            f.classList.toggle('is-compact', compact)
            f.classList.add('is-covered')
          })
          const peek = Number(sheet.dataset.peek)
          const out = []
          for (const face of document.querySelectorAll('.guide-sheet .face')) {
            const card = face.getBoundingClientRect()
            const board = face.querySelector('.face-upright, .face-strip')
            const r = board.getBoundingClientRect()
            const pad = parseFloat(getComputedStyle(board).paddingBottom) || 0
            const shown = card.top + card.height * peek
            if (r.bottom - pad > shown + 1) out.push(`${face.closest('[aria-label]')?.getAttribute('aria-label')} +${(r.bottom - pad - shown).toFixed(1)}px`)
          }
          return out
        },
        [cw, compact],
      )
      check(cut.length === 0, `${nation} ${orientation} boards stay visible on covered cards at ${cw}px${compact ? ' (compact)' : ''}${cut.length ? `: ${cut.slice(0, 4).join('; ')} cut off` : ''}`)
    }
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
    check(overflow.length === 0, `${nation} abbreviations fit at ${cw}px${compact ? ' (compact)' : ''}${overflow.length ? `: ${overflow.join(', ')} overflow` : ''}`)
  }

  // The same sheet with the boards on their side.
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
  await menuItem(page, 'Settings')
  await page.getByRole('radiogroup', { name: 'Rank board' }).getByText('Horizontal', { exact: true }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  await menuItem(page, 'Rank guide')
  await page.getByRole('dialog').waitFor()
  await page.getByText('Cards', { exact: true }).click()
  await page.waitForTimeout(400)
  await page.locator('.guide').screenshot({ path: `${OUT}/${tag}sheet-cards-horizontal.png` })
  await boardsFit('horizontal')
  await ctx.close()
  }
} finally {
  await browser.close()
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
