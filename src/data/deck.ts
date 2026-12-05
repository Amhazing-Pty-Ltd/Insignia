import type { Deck } from '../../engine/types'
import type { Service } from '../insignia/spec'
import AU from '../../modules/au/module.json'
import { RANKS, SERVICE_INFO, SERVICES, type Rank, type RankCode } from './ranks'

// The playing deck (modules/au/module.json): three suits (the services) of eighteen cards each, Ace to
// King, lowest rank to highest. Each card value is one row of equivalent
// ranks, one per service.
//
// Why these eighteen rows (see docs/design.md):
// - Most rows are one ADF code held by all three services.
// - The Ace (E-2: Seaman, Private, Aircraftman) wears no badge in any service:
//   a blank board is the Ace.
// - The 2 pairs Able Seaman and Leading Aircraftman (E-3) with Lance Corporal
//   (E-4). The Army has no E-3 rank ("Private Proficient" is a pay point with
//   no badge), and Defence's skill-recognition guide lists Lance Corporal as
//   the Able Seaman equivalent. Ruling: Harry, 20261205.
// - E-10 (the three one-person appointments), O-0 (Midshipman and the Officer
//   Cadets) and O-1 were left out of the first decks and added in deck 3 at
//   Harry's ask after play-testing (20261205). The Navy's Acting Sub
//   Lieutenant (O-1) wears the same stripe as a Sub Lieutenant (O-2), so in
//   Insignia only those two Navy cards can only be told apart by their value.
// - E-7 (Army only, no longer promoted to) is left out. It stays in the rank guide.

/** The rank ids of each row, Ace first (modules/au/module.json "rows"). */
const ROW_IDS = AU.rows as Record<Service, string>[]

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

/** Card faces, Ace to King: A, 2 … 15, J, Q, K for eighteen values. */
export const CARD_FACES: string[] = ['A', ...Array.from({ length: TOP_VALUE - 4 }, (_, i) => String(i + 2)), 'J', 'Q', 'K']

/**
 * Bumped whenever the deck changes. A card id is service and value, so a game
 * saved under another deck would reload with the wrong ranks; it is dropped.
 */
export const DECK_VERSION: number = AU.deckVersion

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
  words: AU.words,
}
