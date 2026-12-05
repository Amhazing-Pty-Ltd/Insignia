// End-to-end drive of ranked play against `wrangler dev`: the built app, the
// real Worker and a local D1. Signs up with the local password sign-in, sets a
// profile, wins a ranked deal by clicking the cards (with an undo along the
// way), checks the leaderboard, passes the rank test, opens the certificate,
// then deletes the account and checks everything went with it.
//
//   cp .dev.vars.example .dev.vars                    # once
//   npx wrangler d1 migrations apply insignia-dev --local
//   npx wrangler dev --port 8787 &                    # builds the app first
//   BASE=http://localhost:8787 npm run e2e            # writes shots/e2e-*.png
//
// Exits non-zero on any failed check or page error. Look at the pictures.

import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { build } from 'esbuild'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright') // the container's global install

const BASE = process.env.BASE ?? 'http://localhost:8787'
const OUT = process.env.OUT ?? 'shots'
const VIEW = process.env.VIEW === 'phone' ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1280, height: 860 } }
mkdirSync(OUT, { recursive: true })

// The drive knows the answers the way a player would: from the game's own rules and rank data.
const bundle = join(tmpdir(), `insignia-oracle-${process.pid}.mjs`)
await build({ entryPoints: ['tools/test/oracle.ts'], bundle: true, format: 'esm', platform: 'node', outfile: bundle, logLevel: 'error' })
const { solveDeal, solvePlay, answerFor, newGame, apply, isMistake, pickedUp, SERVICE_INFO } = await import(bundle)

let failures = 0
function check(ok, what) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${what}`)
  if (!ok) failures++
}

const health = await (await fetch(`${BASE}/api/health`)).json()
check(health.accounts && health.passwordLogin, `server has accounts and local sign-in (${JSON.stringify(health)})`)

const browser = await chromium.launch()
let page
try {
  const ctx = await browser.newContext({ ...VIEW, locale: 'en-AU', deviceScaleFactor: 1 })
  page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const shot = (n) => page.screenshot({ path: `${OUT}/e2e-${n}.png` })
  const dialog = (name) => page.getByRole('dialog', { name })
  const settle = () => page.waitForTimeout(400) // modals fade in
  // Everything but Undo and Hint lives in the hamburger menu's drawer.
  const menuItem = async (name) => {
    await page.getByRole('button', { name: 'Menu', exact: true }).click()
    await dialog('Menu').waitFor()
    await dialog('Menu').getByRole('button', { name, exact: true }).click()
  }

  await page.goto(BASE)
  await page.waitForSelector('[data-card]')
  check((await page.locator('.ranked-mark').count()) === 0, 'signed out: the deal is practice, not ranked')

  // Choose Standard on the new game screen: the ranked deals below are six columns.
  async function newDeal(level) {
    await menuItem('New game')
    await dialog('New game').waitFor()
    if (level) await dialog('New game').getByRole('radio', { name: level, exact: true }).click()
    await dialog('New game').getByRole('button', { name: 'Deal', exact: true }).click()
    await dialog('New game').waitFor({ state: 'detached' })
  }
  await newDeal('Standard')
  check((await page.locator('.slot.column').count()) === 6, 'the new game screen deals Standard: six columns')

  // ── Signed out: the panel explains, and offers sign-in ──
  await menuItem('Leaderboard')
  await dialog('Leaderboard').waitFor()
  await settle()
  check(await page.getByText('No ranked wins on this board yet.').isVisible(), 'an empty leaderboard says so')
  await page.keyboard.press('Escape')
  await dialog('Leaderboard').waitFor({ state: 'detached' })
  // The account is its own window, behind the person icon at the top right.
  const headerButtons = await page.locator('header.bar').getByRole('button').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
  check(headerButtons[headerButtons.length - 1] === 'Account: sign in', `the account icon sits at the top right (${headerButtons.join(', ')})`)
  await page.getByRole('button', { name: 'Account: sign in', exact: true }).click()
  await dialog('Account').waitFor()
  await settle()
  check(await page.getByText('Google sign-in is not switched on for this server yet.').isVisible(), 'without a Google client the panel says sign-in is not switched on')
  await shot('1-signed-out')

  // ── Sign up with the local password sign-in ──
  const email = `e2e-${Date.now()}@example.test`
  const firstDeal = page.waitForResponse((r) => r.url().endsWith('/api/runs') && r.request().method() === 'POST')
  await page.getByLabel('Name', { exact: true }).fill('Edith Example')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByLabel('Password', { exact: true }).fill('correct-horse-battery')
  await page.getByRole('button', { name: 'Create test account', exact: true }).click()
  await page.getByText('Signed in as').waitFor()
  check(true, 'signed up and signed in')
  check((await page.getByLabel('Leaderboard name', { exact: true }).inputValue()) === 'Edith E', 'suggests a first name and initial, not the full name')

  await page.getByLabel('Leaderboard name', { exact: true }).fill('Edith E2E')
  await page.getByLabel('Country', { exact: true }).first().fill('Australi')
  await page.getByRole('option', { name: /Australia$/ }).click()
  await page.getByRole('button', { name: 'Save', exact: true }).click()
  await page.getByText('Saved.', { exact: true }).waitFor()
  check(true, 'profile saved')
  await shot('2-account')

  // Signing in turns the untouched practice deal into a ranked one.
  let run = await (await firstDeal).json()
  await page.keyboard.press('Escape')
  await dialog('Account').waitFor({ state: 'detached' })
  await page.locator('.ranked-mark').waitFor()
  check(true, 'signing in re-dealt a ranked game')

  // ── Win a ranked deal through the real UI ──
  let log = solveDeal(run.seed, run.columns)
  for (let tries = 0; !log && tries < 30; tries++) {
    const next = page.waitForResponse((r) => r.url().endsWith('/api/runs') && r.request().method() === 'POST')
    await newDeal()
    run = await (await next).json()
    log = solveDeal(run.seed, run.columns)
  }
  check(!!log, `found a deal the hint bot can win (${log?.length} actions)`)
  await page.waitForTimeout(300)

  const top = { position: { x: 20, y: 6 } } // the index band, which shows even on a covered card
  const clickCard = (id) => page.locator(`[data-card="${id}"]`).click(top)
  async function clickTarget(state, to) {
    if (to.pile === 'foundation') {
      const pile = state.foundations[to.service]
      if (pile.length) return clickCard(pile[pile.length - 1])
      return page.getByRole('button', { name: `${SERVICE_INFO[to.service].short} pile`, exact: true }).click()
    }
    const col = state.tableau[to.col]
    if (col.length) return clickCard(col[col.length - 1].id)
    return page.getByRole('button', { name: `Column ${to.col + 1}, empty`, exact: true }).click()
  }
  async function play(state, action) {
    if (action.t === 'd') await page.getByRole('button', { name: /^(Stock, \d+ cards|Turn the waste over)/ }).click()
    else {
      const from = action.from
      const id = from.pile === 'waste' ? state.waste[state.waste.length - 1] : state.tableau[from.col][from.index].id
      await clickCard(id)
      await clickTarget(state, action.to)
    }
    // Hands are slower than scripts: the server keeps wins under 250 ms a move off the board.
    await page.waitForTimeout(270)
  }

  // A mistake through the real UI: pick up a face-up column card and drop it on
  // another column's top card where the rules refuse it.
  async function makeMistake(state) {
    for (let a = 0; a < state.tableau.length; a++) {
      const col = state.tableau[a]
      if (!col.length) continue
      const from = { pile: 'tableau', col: a, index: col.length - 1 }
      if (!pickedUp(state, from).length) continue
      for (let b = 0; b < state.tableau.length; b++) {
        const to = { pile: 'tableau', col: b }
        if (b === a || !state.tableau[b].length || !isMistake(state, from, to)) continue
        await clickCard(col[col.length - 1].id)
        await clickTarget(state, to)
        await page.waitForTimeout(270)
        return true
      }
    }
    return false
  }
  let mistakesMade = 0

  // Armed before the first move, so it must outlast the whole game: about 300 ms a move, up to a few hundred moves.
  const submitted = page.waitForResponse((r) => r.url().includes(`/api/runs/${run.id}`), { timeout: 240_000 })
  submitted.catch(() => {}) // a stalled drive is reported where it is awaited, not as an unhandled rejection
  let state = newGame(run.seed, run.columns)
  for (let i = 0; i < log.length; i++) {
    await play(state, log[i])
    const next = apply(state, log[i])
    if (i === 10) {
      // A mistake, then undo the move before it and play that move again: the
      // log sent to the server follows the undo (losing the mistake), and the
      // mistake still counts.
      if (await makeMistake(next)) mistakesMade++
      await page.getByRole('button', { name: 'Undo', exact: true }).click()
      await play(state, log[i])
    }
    if (i === 20 && (await makeMistake(next))) mistakesMade++
    state = next
    const moves = Number((await page.locator('.score span').first().innerText()).match(/\d+/)[0])
    if (moves !== state.moves) {
      check(false, `move counter after action ${i}: page ${moves}, engine ${state.moves}`)
      break
    }
    // Once every card can go home, the toast offers Finish: press it and watch the
    // cards go one at a time (the counter climbs through each value), not all at once.
    const finishButton = page.locator('.toast.is-shown .toast-action')
    if (i > 20 && (await finishButton.isVisible())) {
      const box = await finishButton.boundingBox()
      check(box.width >= 50, `the Finish button keeps its size (${Math.round(box.width)} px wide)`)
      await finishButton.click()
      const seen = new Set()
      const winDialog = dialog('Every rank is home')
      for (let t = 0; t < 400 && !(await winDialog.isVisible()); t++) {
        seen.add((await page.locator('.score span').first().innerText()).trim())
        await page.waitForTimeout(40)
      }
      const left = state.stock.length + state.waste.length + state.tableau.reduce((n, c) => n + c.length, 0) // cards not yet home
      check(seen.size >= Math.min(3, left), `Finish plays the cards home one at a time (${seen.size} move counts seen for ${left} cards)`)
      break
    }
  }
  const verdict = await submitted
  check(verdict.status() === 200, `the server accepted the win (${verdict.status()})`)
  const outcome = await verdict.json()
  check(mistakesMade === 2 && outcome.mistakes === 2, `the server recorded both mistakes, the undone one included (made ${mistakesMade}, recorded ${outcome.mistakes})`)
  await dialog('Every rank is home').waitFor()
  await page.getByText('Verified', { exact: true }).waitFor()
  await settle()
  check(await page.getByText(/number 1 on the Standard tri-service leaderboard/).isVisible(), 'the win dialog shows the verified place on the level board')
  await shot('3-ranked-win')

  // ── The leaderboard ──
  await page.getByRole('button', { name: 'Leaderboard', exact: true }).click()
  await dialog('Leaderboard').waitFor()
  await settle()
  const row = page.getByRole('table', { name: 'Leaderboard' }).getByRole('row').filter({ hasText: 'Edith E2E' })
  check((await row.count()) === 1, 'the leaderboard lists the player')
  check((await row.getAttribute('aria-current')) === 'true', 'and marks them as you')
  check((await row.getByRole('cell').last().innerText()).trim() === '2', 'and shows their mistakes beside the time')
  for (const by of ['Moves', 'Mistakes', 'Time']) {
    await page.getByRole('radiogroup', { name: 'Sort by' }).getByText(by, { exact: true }).click()
    await page.waitForTimeout(400)
    check((await row.count()) === 1 && (await page.locator('th[aria-sort="ascending"]').innerText()).trim() === by, `sorting by ${by.toLowerCase()} keeps the player and marks the column`)
  }
  // Boards by level: six columns from abbreviations is a Standard win, on that board alone.
  const levels = page.getByRole('radiogroup', { name: 'Level' })
  check(await levels.getByRole('radio', { name: 'Standard', exact: true }).isChecked(), 'the leaderboard opens at the level being played')
  for (const other of ['Trained', 'Veteran', 'Elite']) {
    await levels.getByText(other, { exact: true }).click()
    await page.getByText('No ranked wins on this board yet.').waitFor()
  }
  await shot('4b-leaderboard-level')
  await levels.getByText('Standard', { exact: true }).click()
  await row.waitFor()
  check(true, 'the Standard win is on the Standard board and no other level')
  await page.getByRole('switch', { name: 'Clean wins', exact: true }).click()
  await page.getByText('No ranked wins on this board yet.').waitFor()
  check(true, 'a win with mistakes stays off the clean-wins board')
  await page.getByRole('switch', { name: 'Clean wins', exact: true }).click()
  await row.waitFor()
  await shot('4-leaderboard')

  // One board per nation and deck: the API names both, and a win from an older
  // deck leaves the board. The deck is moved back in the local D1 and restored.
  const auBoard = async () => (await fetch(`${BASE}/api/leaderboard?nation=au&columns=6`)).json()
  const listed = (b) => b.rows.some((r) => r.name === 'Edith E2E')
  const now = await auBoard()
  check(now.nation === 'au' && Number.isInteger(now.deck) && listed(now), `the board names its nation and deck (au, deck ${now.deck}) and lists the win`)
  const d1 = (sql) => execFileSync('npx', ['wrangler', 'd1', 'execute', 'insignia-dev', '--local', '--command', sql], { stdio: 'pipe' })
  d1(`UPDATE run SET deck = deck - 1 WHERE status = 'won'`)
  try {
    check(!listed(await auBoard()), 'a win on an older deck is off the board')
  } finally {
    d1(`UPDATE run SET deck = deck + 1 WHERE status = 'won'`)
  }
  check(listed(await auBoard()), 'and back on it once the deck matches again')
  check(listed(await (await fetch(`${BASE}/api/leaderboard?nation=zz&columns=6`)).json()), 'an unknown nation falls back to Australia')
  await page.getByLabel('Country', { exact: true }).first().fill('New Zea')
  await page.getByRole('option', { name: /New Zealand$/ }).click()
  await page.getByText('No ranked wins on this board yet.').waitFor()
  check(true, 'the country filter hides other countries')

  // ── The rank test ──
  await page.keyboard.press('Escape')
  await dialog('Leaderboard').waitFor({ state: 'detached' })
  await menuItem('Rank test')
  await dialog('Rank test').waitFor()
  let viewWait = page.waitForResponse((r) => /\/api\/tests$/.test(r.url()))
  await page.getByRole('button', { name: 'Start: Rank equivalency: deck ranks', exact: true }).click()
  let view = (await (await viewWait).json()).question
  for (let i = 0; i < view.total; i++) {
    await page.getByText(`Question ${i + 1} of ${view.total}`).waitFor()
    const right = answerFor(view)
    // Miss the first on purpose, to see the lesson for a wrong answer.
    const pick = i === 0 ? view.options.find((o) => o.id !== right) : view.options.find((o) => o.id === right)
    if (i === 0) {
      await settle()
      await shot('5-question')
    }
    await page.getByRole('group', { name: 'Answers' }).getByRole('button', { name: pick.label, exact: true }).click()
    await page.getByText(i === 0 ? 'Not quite.' : 'Correct.', { exact: true }).waitFor()
    if (i === 0) {
      // The lesson is in the colours: the right answer green, the wrong pick red, the rest quiet.
      const answers = page.getByRole('group', { name: 'Answers' })
      const bg = (label) => answers.getByRole('button', { name: label, exact: true }).evaluate((el) => getComputedStyle(el).backgroundColor)
      const other = view.options.find((o) => o.id !== right && o.id !== pick.id)
      const [g, r, n] = await Promise.all([bg(view.options.find((o) => o.id === right).label), bg(pick.label), bg(other.label)])
      check(g !== n && r !== n && g !== r, `after a wrong answer the right answer and the pick stand out (${g} / ${r} / ${n})`)
      await page.mouse.move(0, 0)
      await shot('6-feedback')
    }
    if (i < view.total - 1) {
      viewWait = page.waitForResponse((r) => r.url().endsWith('/next'))
      await page.getByRole('button', { name: 'Next question', exact: true }).click()
      view = await (await viewWait).json()
    }
  }
  await page.getByText('You scored 19 out of 20.').waitFor()
  check(true, 'scored 19 of 20 and passed')
  await page.getByLabel('Name on the certificate').fill('Edith Example')
  const issued = page.waitForResponse((r) => r.url().endsWith('/certificate'))
  await page.getByRole('button', { name: 'Issue certificate', exact: true }).click()
  const cert = await (await issued).json()
  await page.getByText('Your certificate is ready').waitFor()
  await shot('7-passed')

  const certPage = await ctx.newPage()
  const certRes = await certPage.goto(cert.url.replace(/^https?:\/\/[^/]+/, BASE))
  check(certRes.status() === 200 && (await certPage.getByText('Edith Example').isVisible()), 'the certificate page shows the chosen name')
  check(certRes.headers()['x-robots-tag']?.includes('noindex'), 'the certificate page is noindex')
  check(!(await certPage.content()).includes(email), 'the certificate page does not show the email')
  await certPage.screenshot({ path: `${OUT}/e2e-8-certificate.png`, fullPage: true })
  const missing = await certPage.goto(`${BASE}/certificate/AAAAAAAAAAAAAAAAAAAAAA`)
  check(missing.status() === 404, 'an unknown certificate is a 404')
  await certPage.close()

  // ── Single-service boards: a Navy win goes on the Navy board, nowhere else ──
  await page.keyboard.press('Escape')
  await dialog('Rank test').waitFor({ state: 'detached' })
  {
    const req = page.request
    check((await req.post(`${BASE}/api/runs`, { data: { columns: 5, play: 'navy', nation: 'au' } })).status() === 400, 'a Navy ranked deal refuses 5 columns (its boards are 6, 7 and 8)')
    let navyRun = null
    let navyWin = null
    for (let tries = 0; !navyWin && tries < 40; tries++) {
      navyRun = await (await req.post(`${BASE}/api/runs`, { data: { columns: 7, play: 'navy', nation: 'au' } })).json()
      navyWin = solvePlay(navyRun.play, navyRun.seed, navyRun.columns)
    }
    check(navyRun?.play === 'navy' && !!navyWin, `the server deals a Navy ranked game (${navyWin?.moves} moves)`)
    // Hands need time: a win faster than 250 ms a move stays off the boards.
    await page.waitForTimeout(navyWin.moves * 250 + 500)
    const result = await (await req.post(`${BASE}/api/runs/${navyRun.id}`, { data: { log: navyWin.log, labelMode: 'abbr', hints: 0, mistakes: 0 } })).json()
    check(result.position === 1 && !result.tooFast, `the Navy win is checked by replay on the Navy deck (position ${result.position})`)
    // Seven Navy columns read from abbreviations: Standard (a single-service deal has one more column).
    const navyBoard = await (await fetch(`${BASE}/api/leaderboard?nation=au&play=navy&level=3`)).json()
    const triBoard = await (await fetch(`${BASE}/api/leaderboard?nation=au&level=3`)).json()
    const triRow = triBoard.rows.find((r) => r.name === 'Edith E2E')
    check(result.level === 3 && navyBoard.level === 3 && listed(navyBoard) && triRow && triRow.ms !== result.ms, 'it is on the Navy Standard board, and the tri-service Standard board still holds the tri-service win')
    await menuItem('Leaderboard')
    await dialog('Leaderboard').waitFor()
    await dialog('Leaderboard').getByRole('radiogroup', { name: 'Services' }).getByText('Navy', { exact: true }).click()
    await dialog('Leaderboard').getByRole('radiogroup', { name: 'Level' }).getByText('Standard', { exact: true }).click()
    await page.getByRole('table', { name: 'Leaderboard' }).getByRole('row').filter({ hasText: 'Edith E2E' }).waitFor()
    check(true, 'the leaderboard window shows the Navy board')
    await settle()
    await shot('4c-navy-board')
    await page.keyboard.press('Escape')
    await dialog('Leaderboard').waitFor({ state: 'detached' })
  }

  // ── The account lists the certificate; deleting removes everything ──
  await page.getByRole('button', { name: 'Account: Edith Example', exact: true }).click()
  await dialog('Account').waitFor()
  await page.getByText('Verified record').waitFor()
  await settle()
  check(await page.getByRole('link', { name: 'Rank equivalency: deck ranks' }).isVisible(), 'the account lists the certificate')
  check(await page.getByText(/^2 ranked wins\. Best: Standard: .*, Navy Standard: /).isVisible(), 'the account shows the verified record by level, tri-service first, then Navy')
  const certRow = page.locator('.cert-row').first()
  const [rowBox, copyBox] = [await certRow.boundingBox(), await certRow.getByRole('button', { name: /^Copy link/ }).boundingBox()]
  check(rowBox.x + rowBox.width - (copyBox.x + copyBox.width) < 2, 'the copy button sits at the end of the certificate row')
  await page.mouse.wheel(0, 2000)
  await shot('9-account-record')
  await page.getByRole('button', { name: 'Delete account', exact: true }).click()
  await page.getByRole('button', { name: 'Delete everything', exact: true }).click()
  await page.getByRole('button', { name: 'Sign in with Google' }).or(page.getByText('Google sign-in is not switched on')).first().waitFor()
  check(true, 'deleting the account signs out')
  const board = await (await fetch(`${BASE}/api/leaderboard?columns=6`)).json()
  check(!board.rows.some((r) => r.name === 'Edith E2E'), 'the deleted player is off the leaderboard')
  check((await fetch(cert.url.replace(/^https?:\/\/[^/]+/, BASE))).status === 404, 'and their certificate link is dead')

  check(errors.length === 0, `no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`)
  await ctx.close()
} catch (e) {
  check(false, `the drive stopped: ${String(e.message).split('\n')[0]}`)
  console.log(String(e.message).split('\n').slice(1, 4).join('\n'))
  await page?.screenshot({ path: `${OUT}/e2e-stopped.png` }).catch(() => {})
} finally {
  await browser.close()
}

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
