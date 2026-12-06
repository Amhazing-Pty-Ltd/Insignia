import type { Deck } from '../../engine/types'
import type { Service } from '../insignia/spec'
import { MODULES, NATIONS, nationOfService, servicesOf, type Nation } from '../../shared/nations'
import type { Play } from '../../shared/schema'
import { ranksOf, SERVICE_INFO, type Rank, type RankCode } from './ranks'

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

/**
 * One row of equivalent ranks, by service. Typed over every service so callers
 * can index it with any Service; a row holds only its own nation's services.
 */
export type DeckRow = Record<Service, Rank>

export interface CardDef {
  /** Stable id, e.g. "army-7", or "army-7-h" in a single-service deck. Service ids never repeat across nations, so neither do card ids. */
  id: string
  /** The engine's suit: the service in the all-services deck, a playing-card suit in a single-service one. */
  suit: string
  /** Whose rank board the card carries. */
  service: Service
  /** A single-service card's playing-card suit. */
  pip?: Pip
  /** 1 (Ace, lowest) … topValue (King, highest). */
  value: number
  rank: Rank
}

/** Card faces, Ace to King: A, 2 … n, J, Q, K for any number of values. */
export const facesFor = (topValue: number): string[] => ['A', ...Array.from({ length: topValue - 4 }, (_, i) => String(i + 2)), 'J', 'Q', 'K']

/** A nation's deck: its rows, its cards and the engine's view of them. */
export interface NationDeck {
  nation: Nation
  services: Service[]
  rows: DeckRow[]
  /** Every code a card in the deck carries, lowest first. */
  codes: RankCode[]
  topValue: number
  faces: string[]
  /**
   * Bumped whenever the deck changes. A card id is service and value, so a game
   * saved under another deck would reload with the wrong ranks; it is dropped.
   */
  version: number
  /** The all-services deck, suit by suit, Ace to King: the order the shuffle starts from. */
  cards: CardDef[]
  /** The engine's view of the all-services deck. */
  deck: Deck
}

function buildNation(nation: Nation): NationDeck {
  const mod = MODULES[nation]
  const ranks = new Map(ranksOf(nation).map((r) => [r.id, r]))
  const rankOf = (id: string): Rank => {
    const rank = ranks.get(id)
    if (!rank) throw new Error(`Unknown ${nation} rank ${id}`)
    return rank
  }
  const services = servicesOf(nation)
  const rows = (mod.rows as Record<string, string>[]).map((row) => Object.fromEntries(services.map((s) => [s, rankOf(row[s])])) as DeckRow)
  const order = mod.codeOrder as RankCode[]
  const codes = [...new Set(rows.flatMap((row) => services.map((s) => row[s].code)))].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  const cards: CardDef[] = services.flatMap((service) => rows.map((row, i) => ({ id: `${service}-${i + 1}`, suit: service, service, value: i + 1, rank: row[service] })))
  const deck: Deck = {
    id: nation,
    version: mod.deckVersion,
    suits: services.map((s) => ({ id: s, ...SERVICE_INFO[s] })),
    cards: cards.map((c) => ({ id: c.id, suit: c.service, value: c.value, name: c.rank.name, code: c.rank.code })),
    topValue: rows.length,
    words: mod.words,
  }
  return { nation, services, rows, codes, topValue: rows.length, faces: facesFor(rows.length), version: mod.deckVersion, cards, deck }
}

const NATION_DECKS = Object.fromEntries(NATIONS.map((n) => [n.value, buildNation(n.value)])) as Record<Nation, NationDeck>

export const nationDeck = (n: Nation): NationDeck => NATION_DECKS[n]

// Australia's deck under the names the app grew up with; the golden games and
// most tests read these.
const AU_NATION = NATION_DECKS.au

/** Each card value's equivalent ranks, Ace first (Australia). */
export const DECK_ROWS: DeckRow[] = AU_NATION.rows

/** Every ADF code a card in the deck carries, lowest first. */
export const DECK_CODES: RankCode[] = AU_NATION.codes

export const TOP_VALUE = AU_NATION.topValue

/** Australia's card faces, Ace to King: A, 2 … 15, J, Q, K for eighteen values. */
export const CARD_FACES: string[] = AU_NATION.faces

export const DECK_VERSION: number = AU_NATION.version

/** A rank's card value in its nation's deck (1 = Ace), or 0 if it is not in the deck. */
export function deckValue(rankId: string, nation: Nation = 'au'): number {
  const d = NATION_DECKS[nation]
  return d.rows.findIndex((row) => d.services.some((s) => row[s].id === rankId)) + 1
}

export const DECK: CardDef[] = AU_NATION.cards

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
  const rows = NATION_DECKS[nationOfService(service)].rows
  return PIPS.flatMap((p) =>
    rows.map((row, i) => ({ id: `${service}-${i + 1}-${p.id[0]}`, suit: p.id, service, pip: p.id, value: i + 1, rank: row[service] })),
  )
}

const SERVICE_DECKS = new Map<Service, CardDef[]>(NATIONS.flatMap((n) => servicesOf(n.value).map((s) => [s, buildServiceDeck(s)] as const)))

/** An ordinary playing card (the menu's Playing cards): no rank board. */
export interface PlainCard {
  /** e.g. "card-12-h", the Queen of Hearts. */
  id: string
  suit: Pip
  pip: Pip
  /** 1 (Ace) … 13 (King). */
  value: number
  plain: true
}

/** Ace to King of an ordinary deck. */
export const PLAIN_FACES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
const PLAIN_NAMES = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Jack', 'Queen', 'King']

/** The 52 cards, suit by suit, Ace to King: the order the shuffle starts from. */
export const PLAIN_DECK: PlainCard[] = PIPS.flatMap((p) =>
  PLAIN_FACES.map((_, i) => ({ id: `card-${i + 1}-${p.id[0]}`, suit: p.id, pip: p.id, value: i + 1, plain: true as const })),
)

export const plainName = (c: Pick<PlainCard, 'value' | 'pip'>): string => `${PLAIN_NAMES[c.value - 1]} of ${PIP_INFO[c.pip].name}`

/** The engine's view of an ordinary deck. */
export const PLAIN_ENGINE_DECK: Deck = {
  id: 'cards',
  version: 1,
  suits: PIPS.map((p) => ({ id: p.id, name: p.name, short: p.name, colour: p.colour, group: p.group })),
  cards: PLAIN_DECK.map((c) => ({ id: c.id, suit: c.suit, value: c.value, name: plainName(c) })),
  topValue: PLAIN_FACES.length,
  words: { pile: 'suit pile', suit: 'suit', suits: 'suits', groups: 'colours', unit: 'card', top: 'King', topReason: 'nothing ranks above a King, so it needs', bottom: 'Ace', promote: 'Play' },
}

export type AnyCard = CardDef | PlainCard

const BY_ID = new Map<string, AnyCard>(
  [...NATIONS.flatMap((n) => NATION_DECKS[n.value].cards), ...[...SERVICE_DECKS.values()].flat(), ...PLAIN_DECK].map((c) => [c.id, c]),
)

export function cardDef(id: string): AnyCard {
  const c = BY_ID.get(id)
  if (!c) throw new Error(`Unknown card ${id}`)
  return c
}

export type { Play } from '../../shared/schema'

/** The cards of one kind of game, in the engine's fixed order. A single service names its own nation. */
export function cardsFor(play: Exclude<Play, 'cards'>, nation: Nation): CardDef[] {
  return play === 'tri' ? NATION_DECKS[nation].cards : SERVICE_DECKS.get(play)!
}

const DECKS = new Map<Play, Deck>()

/** The engine's view of a kind of game: a nation's all-services deck, one service's, or plain cards. */
export function deckFor(play: Play, nation: Nation): Deck {
  if (play === 'tri') return NATION_DECKS[nation].deck
  if (play === 'cards') return PLAIN_ENGINE_DECK
  let d = DECKS.get(play)
  if (!d) {
    const n = NATION_DECKS[nationOfService(play)]
    d = {
      id: `${n.nation}-${play}`,
      version: n.version,
      suits: PIPS.map((p) => ({ id: p.id, name: p.name, short: p.name, colour: p.colour, group: p.group })),
      cards: SERVICE_DECKS.get(play)!.map((c) => ({ id: c.id, suit: c.suit, value: c.value, name: c.rank.name, code: c.rank.code })),
      topValue: n.topValue,
      words: { ...MODULES[n.nation].words, pile: 'suit pile', suit: 'suit', suits: 'suits', groups: 'colours' },
    }
    DECKS.set(play, d)
  }
  return d
}

export function cardsAtValue(value: number, nation: Nation = 'au'): CardDef[] {
  return NATION_DECKS[nation].cards.filter((c) => c.value === value)
}

/**
 * The Australian deck as the engine sees it. The card order is DECK's (suit by
 * suit, Ace to King), which is what the shuffle starts from: the golden games
 * (src/game/golden.test.ts) fail if it changes.
 */
export const AU_DECK: Deck = AU_NATION.deck

/** "a, b and c" (or "or"). */
export const joinWords = (xs: string[], last: string): string => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ${last} ${xs[xs.length - 1]}`)

/** "a" or "an" before a word. */
const article = (word: string): string => (/^[AEIOUÁÉÍÓÚ]/i.test(word) ? 'an' : 'a')

/** A service's rank by name, as How to play writes it: "a Navy Lieutenant". */
const named = (s: Service, rank: Rank, withArticle: boolean): string => {
  const text = `${SERVICE_INFO[s].short} ${rank.name}`
  return withArticle ? `${article(text)} ${text}` : text
}

/**
 * The real ranks a nation's help text names: its Kings, and an example of the
 * building rule (a captain-level rank on the next rank up from another service),
 * so no nation's How to play talks about another nation's ranks.
 */
export function rankExamples(n: Nation): { kings: string[]; build: string; topShort: string } {
  const { services, rows } = nationDeck(n)
  const top = rows[rows.length - 1]
  const [first, ...others] = services
  const at = rows.findIndex((r) => r[first].code === 'O-3' || r[first].code === 'OF-2')
  const i = at >= 0 && at < rows.length - 1 ? at : Math.floor(rows.length / 2)
  const up = rows[i + 1]
  const fits = others.map((s) => named(s, up[s], true))
  return {
    kings: [...new Set(services.map((s) => top[s].name))],
    /** The module's `top` without "officer": "four-star", New Zealand's "three-star". */
    topShort: MODULES[n].words.top.replace(/ officer$/, ''),
    build: `${named(first, rows[i][first], true).replace(/^a/, 'A')} can sit on ${joinWords(fits, 'or')}, but not on ${named(first, up[first], true)}.`,
  }
}
