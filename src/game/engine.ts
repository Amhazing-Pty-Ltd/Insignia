// Klondike-style solitaire with three suits (Navy, Army, Air Force).
//
// - Tableau: build DOWN by one rank level, and each card must be from a
//   DIFFERENT service to the card it covers (the "red on black" rule).
// - Foundations: one per service, built UP from that service's lowest deck rank.
// - An empty column takes only a four-star officer (the King).
// - Draw one from the stock; the waste can be turned over again without limit.
// - Six columns by default (39 cards is fewer than 52, so seven columns would
//   hide over half the deck); five and seven are the easy and hard options.
//
// The engine is pure: every move returns a new state, so the UI can keep an
// undo history, and every refusal comes with a reason written for a learner.

import { cardDef, cardsAtValue, DECK, TOP_VALUE, type CardDef } from '../data/deck'
import { SERVICE_INFO, SERVICES } from '../data/ranks'
import type { Service } from '../insignia/spec'
import { shuffled } from './rng'

export interface TabCard {
  id: string
  up: boolean
}

export interface GameState {
  seed: number
  stock: string[] // top of pile = last element
  waste: string[] // top of pile = last element
  foundations: Record<Service, string[]>
  tableau: TabCard[][]
  moves: number
  passes: number
}

export type Source =
  | { pile: 'waste' }
  | { pile: 'foundation'; service: Service }
  | { pile: 'tableau'; col: number; index: number }

export type Target = { pile: 'foundation'; service: Service } | { pile: 'tableau'; col: number }

export type Verdict = { ok: true } | { ok: false; reason: string }

/** Columns dealt. 6 is the default; see docs/design.md for the win-rate measurements. */
export const COLUMNS = 6
export const COLUMN_CHOICES = [5, 6, 7] as const

export function newGame(seed: number, columns = COLUMNS): GameState {
  const ids = shuffled(
    DECK.map((c) => c.id),
    seed,
  )
  const tableau: TabCard[][] = []
  let k = 0
  for (let col = 0; col < columns; col++) {
    const pile: TabCard[] = []
    for (let i = 0; i <= col; i++) pile.push({ id: ids[k++], up: i === col })
    tableau.push(pile)
  }
  return {
    seed,
    stock: ids.slice(k),
    waste: [],
    foundations: { navy: [], army: [], raaf: [] },
    tableau,
    moves: 0,
    passes: 0,
  }
}

// ── Describing cards for learners ─────────────────────────────────────────

export function label(card: CardDef): string {
  return `${card.rank.name} (${SERVICE_INFO[card.service].short}, ${card.rank.code})`
}

/** "a Sergeant", "an Air Commodore". */
export function withArticle(phrase: string): string {
  return `${/^[AEIOU]/i.test(phrase) ? 'an' : 'a'} ${phrase}`
}

/** Sentence-initial form: "A Sergeant", "An Admiral". */
function Article(phrase: string): string {
  const s = withArticle(phrase)
  return s[0].toUpperCase() + s.slice(1)
}

function namesAt(value: number, except?: Service): string {
  const names = cardsAtValue(value)
    .filter((c) => c.service !== except)
    .map((c) => `${c.rank.name} (${SERVICE_INFO[c.service].short})`)
  return names.join(' or ')
}

// ── Reading the table ─────────────────────────────────────────────────────

/** The cards a source would pick up, top card last. */
export function pickedUp(state: GameState, from: Source): string[] {
  switch (from.pile) {
    case 'waste':
      return state.waste.length ? [state.waste[state.waste.length - 1]] : []
    case 'foundation': {
      const f = state.foundations[from.service]
      return f.length ? [f[f.length - 1]] : []
    }
    case 'tableau': {
      const pile = state.tableau[from.col]
      if (!pile || from.index < 0 || from.index >= pile.length) return []
      if (!pile[from.index].up) return []
      return pile.slice(from.index).map((c) => c.id)
    }
  }
}

export function isWon(state: GameState): boolean {
  return SERVICES.every((s) => state.foundations[s].length === TOP_VALUE)
}

// ── Rules ─────────────────────────────────────────────────────────────────

export function canMove(state: GameState, from: Source, to: Target): Verdict {
  const cards = pickedUp(state, from)
  if (cards.length === 0) return { ok: false, reason: 'There is no card to move there.' }
  const card = cardDef(cards[0])

  if (to.pile === 'foundation') {
    if (cards.length > 1) {
      return { ok: false, reason: 'Only one card at a time can go up to a service pile.' }
    }
    if (from.pile === 'foundation') return { ok: false, reason: 'That card is already on a service pile.' }
    const pile = state.foundations[to.service]
    const serviceName = SERVICE_INFO[to.service].short
    if (card.service !== to.service) {
      return {
        ok: false,
        reason: `That is the ${serviceName} pile. ${Article(label(card))} goes on the ${SERVICE_INFO[card.service].short} pile.`,
      }
    }
    const nextValue = pile.length + 1
    if (card.value !== nextValue) {
      const next = cardsAtValue(nextValue).find((c) => c.service === to.service)!
      return {
        ok: false,
        reason:
          pile.length === 0
            ? `The ${serviceName} pile starts with its most junior rank in the deck: ${next.rank.name} (${next.rank.code}).`
            : `Next on the ${serviceName} pile is ${next.rank.name} (${next.rank.code}), not ${card.rank.name} (${card.rank.code}).`,
      }
    }
    return { ok: true }
  }

  // Tableau target
  if (from.pile === 'tableau' && from.col === to.col) {
    return { ok: false, reason: 'That card is already in this column.' }
  }
  const pile = state.tableau[to.col]
  if (!pile) return { ok: false, reason: 'There is no such column.' }
  if (pile.length === 0) {
    if (card.value === TOP_VALUE) return { ok: true }
    return {
      ok: false,
      reason: `Only a four-star officer (${namesAt(TOP_VALUE)}) can take an empty column. ${Article(label(card))} cannot.`,
    }
  }
  const top = pile[pile.length - 1]
  if (!top.up) return { ok: false, reason: 'That card is face down.' }
  const under = cardDef(top.id)
  if (card.value === TOP_VALUE) {
    return {
      ok: false,
      reason: `${Article(label(card))} is a four-star officer: nobody outranks them, so they need an empty column or the ${SERVICE_INFO[card.service].short} pile.`,
    }
  }
  if (under.value !== card.value + 1) {
    return {
      ok: false,
      reason: `${Article(label(card))} goes on the next rank up in another service: ${namesAt(card.value + 1, card.service)}. That card is ${withArticle(label(under))}.`,
    }
  }
  if (under.service === card.service) {
    return {
      ok: false,
      reason: `Both cards are ${SERVICE_INFO[card.service].short}. Alternate the services: ${withArticle(card.rank.name)} goes on ${namesAt(card.value + 1, card.service)}.`,
    }
  }
  return { ok: true }
}

export function move(state: GameState, from: Source, to: Target): GameState | null {
  if (!canMove(state, from, to).ok) return null
  const cards = pickedUp(state, from)
  const next: GameState = {
    ...state,
    stock: state.stock,
    waste: state.waste.slice(),
    foundations: { navy: state.foundations.navy.slice(), army: state.foundations.army.slice(), raaf: state.foundations.raaf.slice() },
    tableau: state.tableau.map((p) => p.map((c) => ({ ...c }))),
    moves: state.moves + 1,
  }
  // Take the cards off their source.
  if (from.pile === 'waste') next.waste.pop()
  else if (from.pile === 'foundation') next.foundations[from.service].pop()
  else {
    const pile = next.tableau[from.col]
    pile.splice(from.index)
    if (pile.length && !pile[pile.length - 1].up) pile[pile.length - 1].up = true
  }
  // Put them on the target.
  if (to.pile === 'foundation') next.foundations[to.service].push(cards[0])
  else next.tableau[to.col].push(...cards.map((id) => ({ id, up: true })))
  return next
}

/** Turn a stock card onto the waste, or turn the waste over when the stock is empty. */
export function draw(state: GameState): GameState | null {
  if (state.stock.length === 0) {
    if (state.waste.length === 0) return null
    return { ...state, stock: state.waste.slice().reverse(), waste: [], passes: state.passes + 1, moves: state.moves + 1 }
  }
  const stock = state.stock.slice()
  const id = stock.pop()!
  return { ...state, stock, waste: [...state.waste, id], moves: state.moves + 1 }
}

export function legalTargets(state: GameState, from: Source): Target[] {
  const out: Target[] = []
  for (const service of SERVICES) {
    const t: Target = { pile: 'foundation', service }
    if (canMove(state, from, t).ok) out.push(t)
  }
  for (let col = 0; col < state.tableau.length; col++) {
    const t: Target = { pile: 'tableau', col }
    if (canMove(state, from, t).ok) out.push(t)
  }
  return out
}

/** The best single destination for a tap: a service pile first, then a column with cards, then an empty column. */
export function autoTarget(state: GameState, from: Source): Target | null {
  const targets = legalTargets(state, from)
  if (targets.length === 0) return null
  const foundation = targets.find((t) => t.pile === 'foundation')
  if (foundation) return foundation
  const occupied = targets.find((t) => t.pile === 'tableau' && state.tableau[t.col].length > 0)
  if (occupied) return occupied
  // Moving a whole column into an empty one achieves nothing.
  if (from.pile === 'tableau' && from.index === 0) return null
  return targets[0]
}

/** Why a card has nowhere to go: a lesson in what it needs. */
export function explainNoMove(state: GameState, from: Source): string {
  const cards = pickedUp(state, from)
  if (!cards.length) return 'There is no card there.'
  const card = cardDef(cards[0])
  const pile = SERVICE_INFO[card.service].short
  if (card.value === TOP_VALUE) {
    return `${Article(label(card))} needs an empty column, or the ${pile} pile once it reaches the ${cardsAtValue(TOP_VALUE - 1).find((c) => c.service === card.service)!.rank.name}.`
  }
  const below = card.value > 1 ? cardsAtValue(card.value - 1).find((c) => c.service === card.service)! : null
  const pileText = below ? `, or the ${pile} pile after the ${below.rank.name}` : `, or straight onto the empty ${pile} pile`
  return `Nowhere for the ${label(card)} yet. It goes on ${namesAt(card.value + 1, card.service)}${pileText}.`
}

export type Hint =
  | { kind: 'move'; from: Source; to: Target; why: string }
  | { kind: 'draw'; why: string }
  | { kind: 'none'; why: string }

function tableauSources(state: GameState): Source[] {
  const out: Source[] = []
  state.tableau.forEach((pile, col) => {
    pile.forEach((c, index) => {
      if (c.up) out.push({ pile: 'tableau', col, index })
    })
  })
  return out
}

/** A move that makes progress: to a service pile, or one that turns over or clears something. */
export function productiveMoves(state: GameState): { from: Source; to: Target; why: string }[] {
  const found: { from: Source; to: Target; why: string }[] = []
  const tops: Source[] = state.tableau
    .map((p, col) => ({ pile: 'tableau' as const, col, index: p.length - 1 }))
    .filter((s) => s.index >= 0)
  if (state.waste.length) tops.unshift({ pile: 'waste' })
  for (const from of tops) {
    for (const service of SERVICES) {
      const to: Target = { pile: 'foundation', service }
      if (canMove(state, from, to).ok) {
        found.push({ from, to, why: `Promote the ${label(cardDef(pickedUp(state, from)[0]))} to the ${SERVICE_INFO[service].short} pile.` })
      }
    }
  }
  for (const from of tableauSources(state)) {
    if (from.pile !== 'tableau') continue
    const pile = state.tableau[from.col]
    const exposesHidden = from.index > 0 && !pile[from.index - 1].up
    const clearsColumn = from.index === 0
    for (const to of legalTargets(state, from)) {
      if (to.pile !== 'tableau') continue
      const intoEmpty = state.tableau[to.col].length === 0
      if (exposesHidden || (clearsColumn && !intoEmpty)) {
        found.push({
          from,
          to,
          why: `Move the ${label(cardDef(pile[from.index].id))} to free the card underneath.`,
        })
      }
    }
  }
  if (state.waste.length) {
    const from: Source = { pile: 'waste' }
    for (const to of legalTargets(state, from)) {
      if (to.pile === 'tableau') {
        found.push({ from, to, why: `Play the ${label(cardDef(pickedUp(state, from)[0]))} from the waste.` })
      }
    }
  }
  return found
}

/** True when some card waiting in the stock or waste could be played right now. */
function stockHasPlay(state: GameState): boolean {
  const waiting = [...state.stock, ...state.waste]
  for (const id of waiting) {
    const probe: GameState = { ...state, waste: [id] }
    if (legalTargets(probe, { pile: 'waste' }).length) return true
  }
  return false
}

export function hint(state: GameState): Hint {
  if (isWon(state)) return { kind: 'none', why: 'Every rank is home. Well done.' }
  const moves = productiveMoves(state)
  if (moves.length) return { kind: 'move', ...moves[0] }
  if (stockHasPlay(state)) {
    return { kind: 'draw', why: state.stock.length ? 'Turn over a card from the stock.' : 'Turn the waste over and go through the stock again.' }
  }
  return { kind: 'none', why: 'No useful moves left. Undo a few moves or start a new game.' }
}

export function isStuck(state: GameState): boolean {
  return hint(state).kind === 'none' && !isWon(state)
}

/** Ready to finish automatically: nothing hidden and nothing left to draw. */
export function canAutoFinish(state: GameState): boolean {
  return state.stock.length === 0 && state.waste.length === 0 && state.tableau.every((p) => p.every((c) => c.up)) && !isWon(state)
}

/** The move the automatic finish makes next: the lowest available card goes up. */
export function autoFinishMove(state: GameState): { from: Source; to: Target } | null {
  let best: { from: Source; to: Target; value: number } | null = null
  state.tableau.forEach((pile, col) => {
    if (!pile.length) return
    const from: Source = { pile: 'tableau', col, index: pile.length - 1 }
    const card = cardDef(pile[pile.length - 1].id)
    const to: Target = { pile: 'foundation', service: card.service }
    if (canMove(state, from, to).ok && (!best || card.value < best.value)) best = { from, to, value: card.value }
  })
  if (!best) return null
  const { from, to } = best as { from: Source; to: Target }
  return { from, to }
}

/** One step of the automatic finish. */
export function autoFinishStep(state: GameState): GameState | null {
  const m = autoFinishMove(state)
  return m ? move(state, m.from, m.to) : null
}
