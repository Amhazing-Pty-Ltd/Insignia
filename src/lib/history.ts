// Game history: this device's finished and abandoned games, newest first, and
// how they trend week by week. Pure functions over `games` rows, so the panel
// stays thin and the sums are tested without a browser.

import { levelLabelOf, type GameRecord, type Nation } from '../../shared/schema'

/** What a game was played as, for grouping and filtering: "Standard, tri-service", "Playing cards". */
export function kindOf(r: GameRecord): string {
  const play = r.play ?? 'tri'
  // Games from before levels carry only their columns; they read as Custom.
  const label = levelLabelOf({ play, level: r.level ?? 0 }, r.nation ?? 'au')
  return r.houseRules ? `${label} (house rules)` : label
}

/** This nation's games, newest first. Playing cards belong to whichever nation they were played in. */
export function historyFor(all: GameRecord[], nation: Nation, kind: string | null = null): GameRecord[] {
  return all
    .filter((r) => (r.nation ?? 'au') === nation && (kind === null || kindOf(r) === kind))
    .sort((a, b) => b.endedAt.localeCompare(a.endedAt))
}

/** Every kind of game in these rows, most played first. */
export function kindsIn(rows: GameRecord[]): { kind: string; played: number }[] {
  const n = new Map<string, number>()
  for (const r of rows) n.set(kindOf(r), (n.get(kindOf(r)) ?? 0) + 1)
  return [...n].map(([kind, played]) => ({ kind, played })).sort((a, b) => b.played - a.played || a.kind.localeCompare(b.kind))
}

export interface Week {
  /** Monday of the week, local time, as YYYY-MM-DD. */
  start: string
  played: number
  won: number
  /** Fastest win, or null with no wins. */
  bestSeconds: number | null
  /** Mistakes a game, over the games that counted them; null before any. */
  mistakes: number | null
  /** Hints a game, likewise. */
  hints: number | null
}

/** Local Monday (00:00) of the week holding this time. */
export function mondayOf(d: Date): Date {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7))
  return m
}

function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function average(rows: GameRecord[], pick: (r: GameRecord) => number | undefined): number | null {
  const v = rows.map(pick).filter((x): x is number => typeof x === 'number')
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null
}

/**
 * The last `weeks` weeks up to and including this one, oldest first. Weeks
 * with no games are kept (played 0), so a gap shows as a gap.
 */
export function weeklyTrend(rows: GameRecord[], weeks: number, now: Date = new Date()): Week[] {
  const thisMonday = mondayOf(now)
  const out: Week[] = []
  for (let i = weeks - 1; i >= 0; i--) {
    const from = new Date(thisMonday)
    from.setDate(from.getDate() - 7 * i)
    const to = new Date(from)
    to.setDate(to.getDate() + 7)
    const inWeek = rows.filter((r) => {
      const t = new Date(r.endedAt)
      return t >= from && t < to
    })
    const wins = inWeek.filter((r) => r.won)
    out.push({
      start: ymd(from),
      played: inWeek.length,
      won: wins.length,
      bestSeconds: wins.length ? Math.min(...wins.map((r) => r.seconds)) : null,
      mistakes: average(inWeek, (r) => r.mistakes),
      hints: average(inWeek, (r) => r.hints),
    })
  }
  return out
}

/** How the last ten games compare with the ten before them: the plain-English line at the top of the panel. */
export function progressLine(rows: GameRecord[]): string | null {
  // rows are newest first
  const recent = rows.slice(0, 10)
  const before = rows.slice(10, 20)
  if (recent.length < 10 || before.length < 5) return null
  const rate = (g: GameRecord[]) => g.filter((r) => r.won).length / g.length
  const m = (g: GameRecord[]) => average(g, (r) => r.mistakes)
  const parts: string[] = []
  const r1 = Math.round(rate(recent) * 100)
  const r0 = Math.round(rate(before) * 100)
  const tenBefore = before.length === 10 ? 'the ten before' : `the ${before.length} before`
  parts.push(r1 === r0 ? `You win ${r1}% of games, as before` : `You won ${r1}% of your last ten games, against ${r0}% of ${tenBefore}`)
  const m1 = m(recent)
  const m0 = m(before)
  if (m1 !== null && m0 !== null && Math.abs(m1 - m0) >= 0.5) {
    parts.push(`${m1 < m0 ? 'fewer' : 'more'} mistakes (${m1.toFixed(1)} a game, ${m1 < m0 ? 'down' : 'up'} from ${m0.toFixed(1)})`)
  }
  return `${parts.join(', with ')}.`
}
