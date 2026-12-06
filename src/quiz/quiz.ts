// The rank equivalency test: question sets the Worker generates and marks.
//
// The Worker keeps each test's answer key; the browser only ever gets a
// question view: the service and the insignia drawing to show, the question,
// and the options. The view carries the badge's drawing, not the rank's id,
// so the answer is not sitting in the page.
//
// Two levels:
//   deck  — the 18 rows of the deck, Ace to King. Each question shows a rank
//           (badge, name and service) and asks for its equivalent in another
//           service: the rank on the same card row (Lance Corporal, E-4, is the
//           Army's 2 beside Able Seaman and Leading Aircraftman, E-3).
//   all   — every rank E-2 to O-10 from the badge alone. Half the questions ask
//           which rank wears the badge; half ask for the equivalent in another
//           service, where "No equivalent rank" is sometimes the answer.

import { deckValue, nationDeck, type DeckRow } from '../data/deck'
import { codeLabel, codeOrderOf, ranksOf, SERVICE_INFO, type Rank, type RankCode } from '../data/ranks'
import { servicesOf, type Nation } from '../../shared/nations'
import { mulberry32 } from '../game/rng'
import type { InsigniaSpec, Service } from '../insignia/spec'

export type Level = 'deck' | 'all'

export interface LevelInfo {
  level: Level
  title: string
  summary: string
  questions: number
  pass: number
  /** Seconds the player sees per question. The Worker allows a few more for the network. */
  seconds: number
}

export const LEVELS: Record<Level, LevelInfo> = {
  deck: {
    level: 'deck',
    title: 'Rank equivalency: deck ranks',
    summary: 'The 18 rows of the deck, Ace to King. See a rank and its badge; name its equivalent in another service.',
    questions: 20,
    pass: 18,
    seconds: 30,
  },
  all: {
    level: 'all',
    title: 'Rank equivalency: all ranks, insignia only',
    summary: 'Every rank from E-2 to O-10, from the badge alone. Name the rank, or its equivalent in another service.',
    questions: 20,
    pass: 18,
    seconds: 30,
  },
}

/** A level as one nation's test describes it: its deck's row count and its own range of codes. */
export function levelInfo(level: Level, nation: Nation = 'au'): LevelInfo {
  if (nation === 'au') return LEVELS[level]
  const C = ctx(nation)
  const used = C.order.filter((code) => C.ranks.some((r) => r.code === code))
  const summary =
    level === 'deck'
      ? `The ${C.rows.length} rows of the deck, Ace to King. See a rank and its badge; name its equivalent in another service.`
      : `Every rank from ${used[0]} to ${used[used.length - 1]}, from the badge alone. Name the rank, or its equivalent in another service.`
  return { ...LEVELS[level], summary }
}

/** True only for a test level itself: `in` would also accept `toString` and the like. */
export function isLevel(x: unknown): x is Level {
  return typeof x === 'string' && Object.hasOwn(LEVELS, x)
}

export const NONE = 'none'
export const NONE_LABEL = 'No equivalent rank'

/** One question as the Worker stores it, answer included. */
export interface QuestionKey {
  kind: 'equivalent' | 'identify'
  rankId: string
  /** The service the equivalent is asked for (equivalent questions only). */
  target?: Service
  /** Option ids: rank ids, or NONE. */
  options: string[]
  answer: string
}

/** One question as the browser sees it. */
export interface QuestionView {
  index: number
  total: number
  kind: QuestionKey['kind']
  service: Service
  spec: InsigniaSpec
  /** The rank's name and abbreviation, shown only at the deck level. */
  name?: string
  target?: Service
  prompt: string
  options: { id: string; label: string }[]
  seconds: number
}

/** One nation's ranks, as the test reads them. Rank ids are unique only within a nation, so a test is always one nation's. */
interface Ctx {
  nation: Nation
  ranks: Rank[]
  byId: Map<string, Rank>
  order: RankCode[]
  services: Service[]
  rows: DeckRow[]
}

const CTX = new Map<Nation, Ctx>()

function ctx(nation: Nation): Ctx {
  let c = CTX.get(nation)
  if (!c) {
    const ranks = ranksOf(nation)
    c = { nation, ranks, byId: new Map(ranks.map((r) => [r.id, r])), order: codeOrderOf(nation), services: servicesOf(nation), rows: nationDeck(nation).rows }
    CTX.set(nation, c)
  }
  return c
}

export function rankById(id: string, nation: Nation = 'au'): Rank | undefined {
  return ctx(nation).byId.get(id)
}

function ranksAt(C: Ctx, service: Service, code: RankCode): Rank[] {
  return C.ranks.filter((r) => r.service === service && r.code === code)
}

function sameBadge(a: Rank, b: Rank): boolean {
  return a.service === b.service && JSON.stringify(a.insignia) === JSON.stringify(b.insignia)
}

/** A rank whose badge another rank of its service also wears cannot be named from the badge. */
function hasUniqueBadge(C: Ctx, rank: Rank): boolean {
  return !C.ranks.some((r) => r !== rank && sameBadge(r, rank))
}

function optionLabel(C: Ctx, id: string): string {
  if (id === NONE) return NONE_LABEL
  const r = C.byId.get(id)!
  return `${r.name} (${r.abbr})`
}

type Rand = () => number

function shuffle<T>(items: T[], rand: Rand): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** Pick `n` distractors from the pool, nearest in seniority first, with some shuffle so they vary. */
function nearest(C: Ctx, pool: Rank[], code: RankCode, n: number, rand: Rand): Rank[] {
  const at = C.order.indexOf(code)
  const scored = pool.map((r) => ({ r, d: Math.abs(C.order.indexOf(r.code) - at) + rand() * 2.5 }))
  scored.sort((a, b) => a.d - b.d)
  return scored.slice(0, n).map((s) => s.r)
}

function otherService(C: Ctx, service: Service, rand: Rand): Service {
  const others = C.services.filter((s) => s !== service)
  return others[Math.floor(rand() * others.length)]
}

function equivalentQuestion(C: Ctx, rank: Rank, target: Service, codes: RankCode[], allowNone: boolean, rand: Rand): QuestionKey | null {
  const matches = ranksAt(C, target, rank.code)
  if (matches.length > 1) return null // ambiguous: two ranks at one level
  const answer = matches.length ? matches[0].id : NONE
  if (answer === NONE && !allowNone) return null
  const pool = C.ranks.filter((r) => r.service === target && codes.includes(r.code) && r.id !== answer)
  // Always the same number of options, so the count never hints that the answer is "none".
  const distractors = nearest(C, pool, rank.code, answer === NONE ? 4 : 3, rand).map((r) => r.id)
  const options = shuffle([...(answer === NONE ? [] : [answer]), ...distractors], rand)
  // At the all-ranks level "No equivalent rank" is always offered, last, so its presence gives nothing away.
  if (allowNone) options.push(NONE)
  return { kind: 'equivalent', rankId: rank.id, target, options, answer }
}

/** The deck level: the equivalent is the rank on the same card row. */
function deckQuestion(C: Ctx, rank: Rank, target: Service, rand: Rand): QuestionKey {
  const answer = C.rows[deckValue(rank.id, C.nation) - 1][target].id
  const pool = C.rows.map((row) => row[target]).filter((r) => r.id !== answer)
  const distractors = nearest(C, pool, rank.code, 3, rand).map((r) => r.id)
  return { kind: 'equivalent', rankId: rank.id, target, options: shuffle([answer, ...distractors], rand), answer }
}

function identifyQuestion(C: Ctx, rank: Rank, rand: Rand): QuestionKey {
  const pool = C.ranks.filter((r) => r.service === rank.service && r.id !== rank.id && !sameBadge(r, rank))
  const distractors = nearest(C, pool, rank.code, 3, rand).map((r) => r.id)
  return { kind: 'identify', rankId: rank.id, options: shuffle([rank.id, ...distractors], rand), answer: rank.id }
}

/** A fresh question set for a level, repeatable from its seed. */
export function makeTest(level: Level, seed: number, nation: Nation = 'au'): QuestionKey[] {
  const C = ctx(nation)
  const rand = mulberry32(seed)
  const total = LEVELS[level].questions
  const out: QuestionKey[] = []
  if (level === 'deck') {
    const subjects = shuffle(
      C.ranks.filter((r) => deckValue(r.id, C.nation) > 0),
      rand,
    )
    for (const rank of subjects) {
      if (out.length === total) break
      out.push(deckQuestion(C, rank, otherService(C, rank.service, rand), rand))
    }
  } else {
    const subjects = shuffle(C.ranks.filter((r) => hasUniqueBadge(C, r)), rand)
    for (const rank of subjects) {
      if (out.length === total) break
      const q = out.length % 2 === 0 ? identifyQuestion(C, rank, rand) : equivalentQuestion(C, rank, otherService(C, rank.service, rand), C.order, true, rand)
      if (q) out.push(q)
    }
  }
  return out
}

/** What the browser is shown for question `index`. */
export function viewOf(level: Level, keys: QuestionKey[], index: number, nation: Nation = 'au'): QuestionView {
  const C = ctx(nation)
  const key = keys[index]
  const rank = C.byId.get(key.rankId)!
  const svc = SERVICE_INFO[rank.service].name
  const prompt =
    key.kind === 'identify'
      ? `Which ${svc} rank wears this badge?`
      : level === 'deck'
        ? `What is the equivalent rank in the ${SERVICE_INFO[key.target!].name}?`
        : `This is a ${svc} rank. What is its equivalent in the ${SERVICE_INFO[key.target!].name}?`
  return {
    index,
    total: keys.length,
    kind: key.kind,
    service: rank.service,
    spec: rank.insignia,
    name: level === 'deck' ? `${rank.name} (${rank.abbr})` : undefined,
    target: key.target,
    prompt,
    options: key.options.map((id) => ({ id, label: optionLabel(C, id) })),
    seconds: LEVELS[level].seconds,
  }
}

/** The lesson shown after an answer, right or wrong. */
export function explain(key: QuestionKey, nation: Nation = 'au'): string {
  const C = ctx(nation)
  const rank = C.byId.get(key.rankId)!
  const svc = SERVICE_INFO[rank.service].name
  const it = `${rank.name} (${rank.abbr})`
  if (key.kind === 'identify') return `That badge is the ${svc}'s ${it}, ${codeLabel(rank.code)}.`
  const target = SERVICE_INFO[key.target!].name
  if (key.answer === NONE) return `The ${svc}'s ${it} is ${codeLabel(rank.code)}. The ${target} has no rank at that level.`
  const eq = C.byId.get(key.answer)!
  if (eq.code !== rank.code) {
    if (nation === 'au') {
      return `The ${svc}'s ${it} (${rank.code}) and the ${target}'s ${eq.name} (${eq.abbr}, ${eq.code}) share a card: the Army has no E-3 rank, and Defence pairs Lance Corporal with Able Seaman and Leading Aircraftman.`
    }
    const why = rank.note && /card/.test(rank.note) ? ` ${rank.note}` : eq.note && /card/.test(eq.note) ? ` ${eq.note}` : ''
    return `The ${svc}'s ${it} (${rank.code}) and the ${target}'s ${eq.name} (${eq.abbr}, ${eq.code}) share a card.${why}`
  }
  return `The ${svc}'s ${it} and the ${target}'s ${eq.name} (${eq.abbr}) are both ${codeLabel(rank.code)}.`
}
