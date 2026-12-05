// The checks every deck must pass before it ships (a nation's, or a community
// module's). Returns problems in words a deck author can act on; empty means
// the deck is sound. Playability (does the hint bot ever win?) is measured
// separately, by playouts in the deck's own tests.

import type { Deck } from './types'

export function checkDeck(deck: Deck): string[] {
  const problems: string[] = []
  const suitIds = deck.suits.map((s) => s.id)
  if (deck.suits.length < 2) problems.push('A deck needs at least two suits: the columns alternate between them.')
  if (new Set(suitIds).size !== suitIds.length) problems.push('Two suits share an id.')
  if (!Number.isInteger(deck.topValue) || deck.topValue < 2) problems.push('topValue must be a whole number, 2 or more.')
  const ids = deck.cards.map((c) => c.id)
  if (new Set(ids).size !== ids.length) problems.push('Two cards share an id.')
  for (const suit of suitIds) {
    for (let v = 1; v <= deck.topValue; v++) {
      const n = deck.cards.filter((c) => c.suit === suit && c.value === v).length
      if (n !== 1) problems.push(`Suit "${suit}" has ${n} cards at value ${v}; it needs exactly one.`)
    }
  }
  for (const c of deck.cards) {
    if (!suitIds.includes(c.suit)) problems.push(`Card "${c.id}" names a suit that is not in the deck: "${c.suit}".`)
    if (!Number.isInteger(c.value) || c.value < 1 || c.value > deck.topValue) problems.push(`Card "${c.id}" has value ${c.value}, outside 1 to ${deck.topValue}.`)
    if (!c.name.trim()) problems.push(`Card "${c.id}" has no name.`)
  }
  for (const [k, v] of Object.entries(deck.words)) if (!String(v).trim()) problems.push(`words.${k} is empty.`)
  return problems
}
