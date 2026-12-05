import type { Deck } from '../../engine/types'
import type { Service } from '../insignia/spec'
import { RANKS, SERVICE_INFO, SERVICES, type Rank, type RankCode } from './ranks'

// The playing deck: three suits (the services) of fifteen cards each, Ace to
// King, lowest rank to highest. Each card value is one row of equivalent
// ranks, one per service.
//
// Why these fifteen rows (see docs/design.md):
// - Most rows are one ADF code held by all three services.
// - The Ace (E-2: Seaman, Private, Aircraftman) wears no badge in any service:
//   a blank board is the Ace.
// - The 2 pairs Able Seaman and Leading Aircraftman (E-3) with Lance Corporal
//   (E-4). The Army has no E-3 rank ("Private Proficient" is a pay point with
//   no badge), and Defence's skill-recognition guide lists Lance Corporal as
//   the Able Seaman equivalent. Ruling: Harry, 20261205.
// - E-7 (Army only, no longer promoted to), E-10 (one-person appointments),
//   O-0 and O-1 (training ranks; the Navy's Acting Sub Lieutenant wears the
//   same stripe as a Sub Lieutenant) are left out. They stay in the rank guide.

/** The rank ids of each row, Ace first. */
const ROW_IDS: Record<Service, string>[] = [
  { navy: 'navy-smn', army: 'army-pte', raaf: 'raaf-ac' },
  { navy: 'navy-ab', army: 'army-lcpl', raaf: 'raaf-lac' },
  ...(['E-5', 'E-6', 'E-8', 'E-9', 'O-2', 'O-3', 'O-4', 'O-5', 'O-6', 'O-7', 'O-8', 'O-9', 'O-10'] as RankCode[]).map((code) => {
    const at = (service: Service) => {
      const rank = RANKS.find((r) => r.service === service && r.code === code)
      if (!rank) throw new Error(`No ${service} rank at ${code}`)
      return rank.id
    }
    return { navy: at('navy'), army: at('army'), raaf: at('raaf') }
  }),
]

function rankOf(id: string): Rank {
  const rank = RANKS.find((r) => r.id === id)
  if (!rank) throw new Error(`Unknown rank ${id}`)
  return rank
}

/** Each card value's equivalent ranks, Ace first. */
export const DECK_ROWS: Record<Service, Rank>[] = ROW_IDS.map((row) => ({
  navy: rankOf(row.navy),
  army: rankOf(row.army),
  raaf: rankOf(row.raaf),
}))

/** Every ADF code a card in the deck carries, lowest first. */
export const DECK_CODES: RankCode[] = [...new Set(DECK_ROWS.flatMap((row) => SERVICES.map((s) => row[s].code)))]

export const TOP_VALUE = DECK_ROWS.length

/** Card faces, Ace to King: A, 2 … 12, J, Q, K for fifteen values. */
export const CARD_FACES: string[] = ['A', ...Array.from({ length: TOP_VALUE - 4 }, (_, i) => String(i + 2)), 'J', 'Q', 'K']

/**
 * Bumped whenever the deck changes. A card id is service and value, so a game
 * saved under another deck would reload with the wrong ranks; it is dropped.
 */
export const DECK_VERSION = 2

/** A rank's card value (1 = Ace), or 0 if it is not in the deck. */
export function deckValue(rankId: string): number {
  return DECK_ROWS.findIndex((row) => SERVICES.some((s) => row[s].id === rankId)) + 1
}

export interface CardDef {
  /** Stable id, e.g. "army-7". */
  id: string
  service: Service
  /** 1 (Ace, lowest) … 15 (King, highest). */
  value: number
  rank: Rank
}

function buildDeck(): CardDef[] {
  const cards: CardDef[] = []
  for (const service of SERVICES) {
    DECK_ROWS.forEach((row, i) => {
      cards.push({ id: `${service}-${i + 1}`, service, value: i + 1, rank: row[service] })
    })
  }
  return cards
}

export const DECK: CardDef[] = buildDeck()

const BY_ID = new Map(DECK.map((c) => [c.id, c]))

export function cardDef(id: string): CardDef {
  const c = BY_ID.get(id)
  if (!c) throw new Error(`Unknown card ${id}`)
  return c
}

export function cardsAtValue(value: number): CardDef[] {
  return DECK.filter((c) => c.value === value)
}

/**
 * The Australian deck as the engine sees it. The card order is DECK's (suit by
 * suit, Ace to King), which is what the shuffle starts from: the golden games
 * (src/game/golden.test.ts) fail if it changes.
 */
export const AU_DECK: Deck = {
  id: 'au',
  version: DECK_VERSION,
  suits: SERVICES.map((s) => ({ id: s, ...SERVICE_INFO[s] })),
  cards: DECK.map((c) => ({ id: c.id, suit: c.service, value: c.value, name: c.rank.name, code: c.rank.code })),
  topValue: TOP_VALUE,
  words: {
    pile: 'service pile',
    suit: 'service',
    suits: 'services',
    unit: 'rank',
    top: 'four-star officer',
    topReason: 'nobody outranks them, so they need',
    bottom: 'most junior rank in the deck',
    promote: 'Promote',
  },
}
