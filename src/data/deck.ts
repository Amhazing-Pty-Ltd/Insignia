import type { Service } from '../insignia/spec'
import { RANKS, SERVICES, type Rank, type RankCode } from './ranks'

// The playing deck: three suits (the services) of thirteen cards each, Ace to
// King, lowest rank to highest. Each card value is one ADF rank level, so the
// three cards of a value are equivalent ranks.
//
// Why these thirteen levels (see docs/design.md):
// - Every level has a distinct badge in all three services.
// - E-2 (no badge in any service), E-3/E-4 (no Army E-3 badge, no Navy or RAAF
//   E-4) and E-7 (Army only, no longer promoted to) cannot make a three-suit row.
// - O-1 is left out: the Navy's Acting Sub Lieutenant wears the same stripe as
//   a Sub Lieutenant, and the Army now commissions straight to Lieutenant.
// Those ranks still appear in the rank guide.
export const DECK_CODES: RankCode[] = [
  'E-5', 'E-6', 'E-8', 'E-9', 'O-2', 'O-3', 'O-4', 'O-5', 'O-6', 'O-7', 'O-8', 'O-9', 'O-10',
]

export const CARD_FACES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

export const TOP_VALUE = DECK_CODES.length

export interface CardDef {
  /** Stable id, e.g. "army-7". */
  id: string
  service: Service
  /** 1 (Ace, lowest) … 13 (King, highest). */
  value: number
  rank: Rank
}

function buildDeck(): CardDef[] {
  const cards: CardDef[] = []
  for (const service of SERVICES) {
    DECK_CODES.forEach((code, i) => {
      const rank = RANKS.find((r) => r.service === service && r.code === code)
      if (!rank) throw new Error(`No ${service} rank at ${code}`)
      cards.push({ id: `${service}-${i + 1}`, service, value: i + 1, rank })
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
