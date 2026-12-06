// Who salutes? Two cards from one nation's deck meet: which person salutes
// first, or neither?
//
// The rules are each nation's config (module.json `salute`), sourced in its
// research.md:
//   - only commissioned officers are saluted (a rank's status: officer,
//     officer in training, other rank, or unsettled where the sources differ);
//   - the junior salutes first, across the services by equivalent rank, and
//     the deck's rows are the equivalence: two cards of one value are equal,
//     and equals do not salute each other first;
//   - a pair the sources do not settle is never dealt (two junior officers on
//     different rows; a rank whose own status is unsettled, where the answer
//     turns on it).
//
// Plain logic with no browser code, so a Worker can deal and mark a ranked
// drill from the same seed later (docs/plan-who-salutes.md, phase 2).

import { MODULES, type Nation, type SaluteConfig, type SaluteStatus, type Service } from '../../shared/nations'
import { nationDeck, type CardDef } from '../data/deck'
import { SERVICE_INFO } from '../data/ranks'
import { mulberry32 } from '../game/rng'

/** Which card: the one on the left or the one on the right. */
export type Side = 'left' | 'right'

/** Who salutes first: the left card, the right card, or neither. */
export type Answer = Side | 'neither'

export interface SalutePair {
  left: CardDef
  right: CardDef
  answer: Answer
}

/** Pairs in a round, practice or drill. */
export const ROUND_SIZE = 20

/** Added to a drill's time for each wrong answer. */
export const PENALTY_MS = 5000

/** A nation's saluting rules, or null when it has none yet (the game is not offered there). */
export function saluteRules(nation: Nation): SaluteConfig | null {
  return MODULES[nation].salute ?? null
}

export const offersSalute = (nation: Nation): boolean => saluteRules(nation) !== null

function rulesOf(nation: Nation): SaluteConfig {
  const r = saluteRules(nation)
  if (!r) throw new Error(`No saluting rules for ${nation}`)
  return r
}

/** Whether this card's rank is saluted: by rank first, then by code. */
export function statusOf(card: CardDef, nation: Nation): SaluteStatus {
  const r = rulesOf(nation)
  return r.ranks?.[card.rank.id] ?? (r.officers.includes(card.rank.code) ? 'officer' : 'other')
}

/**
 * Who salutes first when `a` and `b` meet: 'a', 'b' or 'neither', or null when
 * the sources do not settle it (such a pair is never dealt).
 */
export function ruling(a: CardDef, b: CardDef, nation: Nation): 'a' | 'b' | 'neither' | null {
  if (a.id === b.id) return null
  const sa = statusOf(a, nation)
  const sb = statusOf(b, nation)
  if (a.value === b.value) return sa === sb && sa !== 'unsettled' ? 'neither' : null
  const [junior, senior, js, ss] = a.value < b.value ? [a, b, sa, sb] : [b, a, sb, sa]
  if (ss === 'unsettled') return null
  // Warrant officers, the ranks below them and officers in training are not saluted.
  if (ss !== 'officer') return 'neither'
  // Two junior officers: the sources do not agree that one salutes the other.
  const band = rulesOf(nation).juniorOfficers
  if (js !== 'other' && band.includes(junior.rank.code) && band.includes(senior.rank.code)) return null
  return junior === a ? 'a' : 'b'
}

/** The answer for two cards side by side, or null when the pair is never dealt. */
export function answerFor(left: CardDef, right: CardDef, nation: Nation): Answer | null {
  const r = ruling(left, right, nation)
  return r === null ? null : r === 'neither' ? 'neither' : r === 'a' ? 'left' : 'right'
}

interface Candidate {
  a: CardDef
  b: CardDef
  neither: boolean
  weight: number
}

const POOLS = new Map<Nation, Candidate[]>()

/**
 * Every pair the sources settle, weighted: near ranks over distant ones (a
 * Private and a General teach little), and the pairs that catch people out
 * four times over.
 */
function pool(nation: Nation): Candidate[] {
  let out = POOLS.get(nation)
  if (out) return out
  out = []
  const cards = nationDeck(nation).cards
  const band = rulesOf(nation).juniorOfficers
  for (let i = 0; i < cards.length; i++) {
    for (let j = i + 1; j < cards.length; j++) {
      const a = cards[i]
      const b = cards[j]
      const r = ruling(a, b, nation)
      if (r === null) continue
      const [junior, senior] = a.value < b.value ? [a, b] : [b, a]
      const sj = statusOf(junior, nation)
      const ss = statusOf(senior, nation)
      // Same title, different rank: a Navy Captain and an Army Captain. There
      // are only a few such pairs, so each comes up in about one round in four.
      if (a.rank.name === b.rank.name && a.value !== b.value) {
        out.push({ a, b, neither: r === 'neither', weight: 12 })
        continue
      }
      const trap =
        // Equals across the services: a Navy Lieutenant and an Army Captain.
        (a.value === b.value && ss === 'officer') ||
        // A warrant officer meets the newest officer.
        (sj === 'other' && ss === 'officer' && band.includes(senior.rank.code)) ||
        // The senior is an officer in training.
        ss === 'training'
      out.push({ a, b, neither: r === 'neither', weight: (trap ? 4 : 1) / Math.max(1, Math.abs(a.value - b.value)) })
    }
  }
  POOLS.set(nation, out)
  return out
}

/** The number of pairs a nation can deal: every pair its sources settle. */
export const settledPairs = (nation: Nation): number => pool(nation).length

/**
 * A round of pairs, repeatable from its seed: about a third answered
 * "neither", the rest split between left and right. No pair repeats, and no
 * card is in two pairs running.
 */
export function makeRound(seed: number, nation: Nation, size = ROUND_SIZE): SalutePair[] {
  const rand = mulberry32(seed)
  const all = pool(nation)
  const neither = Math.round(size / 3)
  const kinds = Array.from({ length: size }, (_, i) => i < neither)
  for (let i = kinds.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[kinds[i], kinds[j]] = [kinds[j], kinds[i]]
  }
  const used = new Set<Candidate>()
  const out: SalutePair[] = []
  let last: string[] = []
  for (const wantNeither of kinds) {
    const fresh = (c: Candidate) => !used.has(c) && !last.includes(c.a.id) && !last.includes(c.b.id)
    let options = all.filter((c) => c.neither === wantNeither && fresh(c))
    if (!options.length) options = all.filter(fresh)
    const total = options.reduce((s, c) => s + c.weight, 0)
    let x = rand() * total
    let pick = options[options.length - 1]
    for (const c of options) {
      x -= c.weight
      if (x < 0) {
        pick = c
        break
      }
    }
    used.add(pick)
    last = [pick.a.id, pick.b.id]
    const [left, right] = rand() < 0.5 ? [pick.a, pick.b] : [pick.b, pick.a]
    out.push({ left, right, answer: answerFor(left, right, nation)! })
  }
  return out
}

/** "Royal Marines" rather than "Marines Captain"; the short name elsewhere. */
function serviceWord(s: Service): string {
  const short = SERVICE_INFO[s].short
  return short === 'Marines' ? 'Royal Marines' : short
}

/** "Army Lieutenant"; "Warrant Officer of the Air Force", whose title names its service already. */
export function titleOf(card: CardDef): string {
  return card.rank.name.endsWith(SERVICE_INFO[card.service].short) ? card.rank.name : `${serviceWord(card.service)} ${card.rank.name}`
}

/** "the Army Lieutenant (LT, O-2)" */
function who(card: CardDef): string {
  return `the ${titleOf(card)} (${card.rank.abbr}, ${card.rank.code})`
}

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)

/** The lesson after an answer, right or wrong. */
export function lesson(pair: SalutePair, nation: Nation): string {
  const { left, right, answer } = pair
  if (answer === 'neither') {
    if (left.value === right.value) {
      return left.rank.code === right.rank.code
        ? `${capital(who(left))} and ${who(right)} are both ${left.rank.code}: equal rank, so neither salutes first.`
        : `${capital(who(left))} and ${who(right)} are equivalent ranks (they share a card), so neither salutes first.`
    }
    const [junior, senior] = left.value < right.value ? [left, right] : [right, left]
    if (statusOf(senior, nation) === 'training') {
      return `${capital(who(senior))} is an officer in training with no commission yet, so is not saluted. Neither salutes.`
    }
    return `Only commissioned officers are saluted. ${capital(who(senior))} outranks ${who(junior)} but holds no commission, so neither salutes.`
  }
  const junior = answer === 'left' ? left : right
  const senior = answer === 'left' ? right : left
  let text = `${capital(who(junior))} salutes ${who(senior)} first, and the salute is returned.`
  if (junior.rank.name === senior.rank.name) text += ' Same title, different rank.'
  else if (statusOf(junior, nation) === 'other' && rulesOf(nation).juniorOfficers.includes(senior.rank.code)) text += ' Every commissioned officer is saluted, however junior.'
  else if (junior.service !== senior.service) text += ` ${senior.rank.code} outranks ${junior.rank.code}, whatever the service.`
  return text
}

/** What the player answered, in words: "You had the Army Brigadier (BRIG, O-7) saluting." */
export function answered(pair: SalutePair, choice: Answer): string {
  if (choice === 'neither') return 'You said neither salutes.'
  return `You had ${who(choice === 'left' ? pair.left : pair.right)} saluting.`
}

/**
 * What a wrongly saluted card says back, if anything: the ranks work for a
 * living, and an officer in training has no commission yet. Null for any
 * other answer.
 */
export function reaction(pair: SalutePair, choice: Answer, nation: Nation): { side: Side; line: string } | null {
  if (choice === pair.answer || choice === 'neither') return null
  const side: Side = choice === 'left' ? 'right' : 'left'
  const status = statusOf(side === 'left' ? pair.left : pair.right, nation)
  const lines = rulesOf(nation).lines
  if (status === 'other') return { side, line: lines.other }
  if (status === 'training') return { side, line: lines.training }
  return null
}

/** A drill's score: its time plus the penalty for each wrong answer. Lower is better. */
export const drillScore = (ms: number, mistakes: number): number => ms + mistakes * PENALTY_MS
