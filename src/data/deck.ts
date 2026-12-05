import type { Deck } from '../../engine/types'
import type { Service } from '../insignia/spec'
import AU from '../../modules/au/module.json'
import type { Play } from '../../shared/schema'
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
  /** Stable id, e.g. "army-7", or "army-7-h" in a single-service deck. */
  id: string
  /** The engine's suit: the service in the tri-service deck, a playing-card suit in a single-service one. */
  suit: string
  /** Whose rank board the card carries. */
  service: Service
  /** A single-service card's playing-card suit. */
  pip?: Pip
  /** 1 (Ace, lowest) … TOP_VALUE (King, highest). */
  value: number
  rank: Rank
}

function buildDeck(): CardDef[] {
  const cards: CardDef[] = []
  for (const service of SERVICES) {
    DECK_ROWS.forEach((row, i) => {
      cards.push({ id: `${service}-${i + 1}`, suit: service, service, value: i + 1, rank: row[service] })
    })
  }
  return cards
}

export const DECK: CardDef[] = buildDeck()

/**
 * A single-service game: one service's ranks in the four playing-card suits,
 * stacked red on black like ordinary Klondike (Harry's idea, 20261205). The
 * same eighteen ranks, so the same card values; four suits make it easier,
 * which its deal sizes allow for (docs/design.md).
 */
export type Pip = 'spades' | 'hearts' | 'diamonds' | 'clubs'

export interface PipInfo {
  id: Pip
  name: string
  symbol: string
  group: 'red' | 'black'
  colour: string
}

export const PIPS: PipInfo[] = [
  { id: 'spades', name: 'Spades', symbol: '♠', group: 'black', colour: '#1d1d1f' },
  { id: 'hearts', name: 'Hearts', symbol: '♥', group: 'red', colour: '#c62828' },
  { id: 'diamonds', name: 'Diamonds', symbol: '♦', group: 'red', colour: '#c62828' },
  { id: 'clubs', name: 'Clubs', symbol: '♣', group: 'black', colour: '#1d1d1f' },
]

export const PIP_INFO = Object.fromEntries(PIPS.map((p) => [p.id, p])) as Record<Pip, PipInfo>

function buildServiceDeck(service: Service): CardDef[] {
  return PIPS.flatMap((p) =>
    DECK_ROWS.map((row, i) => ({ id: `${service}-${i + 1}-${p.id[0]}`, suit: p.id, service, pip: p.id, value: i + 1, rank: row[service] })),
  )
}

const SERVICE_DECKS = Object.fromEntries(SERVICES.map((s) => [s, buildServiceDeck(s)])) as Record<Service, CardDef[]>

const BY_ID = new Map([...DECK, ...Object.values(SERVICE_DECKS).flat()].map((c) => [c.id, c]))

export function cardDef(id: string): CardDef {
  const c = BY_ID.get(id)
  if (!c) throw new Error(`Unknown card ${id}`)
  return c
}

export type { Play } from '../../shared/schema'

/** The cards of one kind of game, in the engine's fixed order. */
export function cardsFor(play: Play): CardDef[] {
  return play === 'tri' ? DECK : SERVICE_DECKS[play]
}

const SINGLE_WORDS = { ...AU.words, pile: 'suit pile', suit: 'suit', suits: 'suits', groups: 'colours' }

const DECKS = new Map<Play, Deck>()

/** The engine's view of a kind of game. The tri-service deck is AU_DECK. */
export function deckFor(play: Play): Deck {
  if (play === 'tri') return AU_DECK
  let d = DECKS.get(play)
  if (!d) {
    d = {
      id: `au-${play}`,
      version: DECK_VERSION,
      suits: PIPS.map((p) => ({ id: p.id, name: p.name, short: p.name, colour: p.colour, group: p.group })),
      cards: SERVICE_DECKS[play].map((c) => ({ id: c.id, suit: c.suit, value: c.value, name: c.rank.name, code: c.rank.code })),
      topValue: TOP_VALUE,
      words: SINGLE_WORDS,
    }
    DECKS.set(play, d)
  }
  return d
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
