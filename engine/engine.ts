// Klondike-style solitaire for any deck of suits valued Ace to King.
//
// - Tableau: build DOWN by one value, and each card must be from a DIFFERENT
//   suit to the card it covers (the "red on black" rule, for any number of
//   suits).
// - Foundations: one per suit, built UP from the Ace.
// - An empty column takes only the top value (the King), unless the rules say
//   any card may.
// - Draw one (or three) from the stock; the waste can be turned over again
//   without limit, unless the rules set one.
//
// The engine is pure: every move returns a new state, so a UI can keep an undo
// history, and every refusal comes with a reason written for a learner, in
// the deck's own words (Deck.words).
//
// createEngine binds a deck and a set of rules. Insignia's Australian game is
// `createEngine(AU_DECK)` (src/game/engine.ts); the golden games
// (src/game/golden.test.ts) pin its behaviour byte for byte.

import { shuffled } from './rng'
import { STANDARD_RULES, type Deck, type EngineCard, type GameState, type Hint, type Rules, type Source, type TabCard, type Target, type Verdict } from './types'

/** "a Sergeant", "an Air Commodore". */
export function withArticle(phrase: string): string {
  return `${/^[AEIOU]/i.test(phrase) ? 'an' : 'a'} ${phrase}`
}

/** Sentence-initial form: "A Sergeant", "An Admiral". */
function Article(phrase: string): string {
  const s = withArticle(phrase)
  return s[0].toUpperCase() + s.slice(1)
}

export type Engine = ReturnType<typeof createEngine>

export function createEngine(deck: Deck, rules: Rules = STANDARD_RULES) {
  const TOP = deck.topValue
  const W = deck.words
  const SUITS = deck.suits.map((s) => s.id)
  const SUIT = new Map(deck.suits.map((s) => [s.id, s]))
  const BY_ID = new Map(deck.cards.map((c) => [c.id, c]))

  const short = (suit: string): string => SUIT.get(suit)!.short
  const groupOf = (suit: string): string => SUIT.get(suit)!.group ?? suit
  const grouped = deck.suits.some((s) => s.group !== undefined)

  function card(id: string): EngineCard {
    const c = BY_ID.get(id)
    if (!c) throw new Error(`Unknown card ${id}`)
    return c
  }

  function cardsAtValue(value: number): EngineCard[] {
    return deck.cards.filter((c) => c.value === value)
  }

  /** The card of one suit at one value. */
  function cardOf(suit: string, value: number): EngineCard {
    return cardsAtValue(value).find((c) => c.suit === suit)!
  }

  function newGame(seed: number, columns: number): GameState {
    const ids = shuffled(
      deck.cards.map((c) => c.id),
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
      foundations: Object.fromEntries(SUITS.map((s) => [s, [] as string[]])),
      tableau,
      moves: 0,
      passes: 0,
    }
  }

  // ── Describing cards for learners ───────────────────────────────────────

  function label(c: EngineCard): string {
    return c.code ? `${c.name} (${short(c.suit)}, ${c.code})` : `${c.name} (${short(c.suit)})`
  }

  /** Name and code without the suit, for sentences that already name it. */
  function nameCode(c: EngineCard): string {
    return c.code ? `${c.name} (${c.code})` : c.name
  }

  function namesAt(value: number, except?: string): string {
    return cardsAtValue(value)
      .filter((c) => except === undefined || groupOf(c.suit) !== groupOf(except))
      .map((c) => `${c.name} (${short(c.suit)})`)
      .join(' or ')
  }

  // ── Reading the table ───────────────────────────────────────────────────

  /** The cards a source would pick up, top card last. */
  function pickedUp(state: GameState, from: Source): string[] {
    switch (from.pile) {
      case 'waste':
        return state.waste.length ? [state.waste[state.waste.length - 1]] : []
      case 'foundation': {
        const f = state.foundations[from.service]
        return f && f.length ? [f[f.length - 1]] : []
      }
      case 'tableau': {
        const pile = state.tableau[from.col]
        if (!pile || from.index < 0 || from.index >= pile.length) return []
        if (!pile[from.index].up) return []
        return pile.slice(from.index).map((c) => c.id)
      }
    }
  }

  function isWon(state: GameState): boolean {
    return SUITS.every((s) => state.foundations[s].length === TOP)
  }

  // ── Rules ───────────────────────────────────────────────────────────────

  function canMove(state: GameState, from: Source, to: Target): Verdict {
    const cards = pickedUp(state, from)
    if (cards.length === 0) return { ok: false, reason: 'There is no card to move there.' }
    const c = card(cards[0])

    if (to.pile === 'foundation') {
      if (cards.length > 1) {
        return { ok: false, reason: `Only one card at a time can go up to a ${W.pile}.` }
      }
      if (from.pile === 'foundation') return { ok: false, reason: `That card is already on a ${W.pile}.` }
      const pile = state.foundations[to.service]
      if (!pile) return { ok: false, reason: 'There is no such pile.' }
      const suitName = short(to.service)
      if (c.suit !== to.service) {
        return {
          ok: false,
          reason: `That is the ${suitName} pile. ${Article(label(c))} goes on the ${short(c.suit)} pile.`,
        }
      }
      const nextValue = pile.length + 1
      if (c.value !== nextValue) {
        const next = cardOf(to.service, nextValue)
        return {
          ok: false,
          reason:
            pile.length === 0
              ? `The ${suitName} pile starts with its ${W.bottom}: ${nameCode(next)}.`
              : `Next on the ${suitName} pile is ${nameCode(next)}, not ${nameCode(c)}.`,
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
      if (c.value === TOP || rules.emptyColumn === 'any') return { ok: true }
      return {
        ok: false,
        reason: `Only ${withArticle(W.top)} (${namesAt(TOP)}) can take an empty column. ${Article(label(c))} cannot.`,
      }
    }
    const top = pile[pile.length - 1]
    if (!top.up) return { ok: false, reason: 'That card is face down.' }
    const under = card(top.id)
    if (c.value === TOP) {
      return {
        ok: false,
        reason: `${Article(label(c))} is ${withArticle(W.top)}: ${W.topReason} an empty column or the ${short(c.suit)} pile.`,
      }
    }
    if (under.value !== c.value + 1) {
      return {
        ok: false,
        reason: `${Article(label(c))} goes on the next ${W.unit} up in another ${W.suit}: ${namesAt(c.value + 1, c.suit)}. That card is ${withArticle(label(under))}.`,
      }
    }
    if (groupOf(under.suit) === groupOf(c.suit)) {
      const both = grouped ? groupOf(c.suit) : short(c.suit)
      return {
        ok: false,
        reason: `Both cards are ${both}. Alternate the ${grouped ? (W.groups ?? 'colours') : W.suits}: ${withArticle(c.name)} goes on ${namesAt(c.value + 1, c.suit)}.`,
      }
    }
    return { ok: true }
  }

  /**
   * A mistake: a real attempt (there is a face-up card to pick up) at a move the
   * rules refuse. Dropping a card back where it came from is a change of mind,
   * not a mistake.
   */
  function isMistake(state: GameState, from: Source, to: Target): boolean {
    if (pickedUp(state, from).length === 0) return false
    if (from.pile === 'tableau' && to.pile === 'tableau' && from.col === to.col) return false
    return !canMove(state, from, to).ok
  }

  function move(state: GameState, from: Source, to: Target): GameState | null {
    if (!canMove(state, from, to).ok) return null
    const cards = pickedUp(state, from)
    const next: GameState = {
      ...state,
      stock: state.stock,
      waste: state.waste.slice(),
      foundations: Object.fromEntries(Object.entries(state.foundations).map(([s, f]) => [s, f.slice()])),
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

  /** True while the waste may still be turned back into the stock. */
  function canRedeal(state: GameState): boolean {
    return rules.redeals === null || state.passes < rules.redeals
  }

  /** Turn stock cards onto the waste, or turn the waste over when the stock is empty. */
  function draw(state: GameState): GameState | null {
    if (state.stock.length === 0) {
      if (state.waste.length === 0 || !canRedeal(state)) return null
      return { ...state, stock: state.waste.slice().reverse(), waste: [], passes: state.passes + 1, moves: state.moves + 1 }
    }
    const stock = state.stock.slice()
    const turned = stock.splice(Math.max(0, stock.length - rules.draw)).reverse()
    return { ...state, stock, waste: [...state.waste, ...turned], moves: state.moves + 1 }
  }

  function legalTargets(state: GameState, from: Source): Target[] {
    const out: Target[] = []
    for (const service of SUITS) {
      const t: Target = { pile: 'foundation', service }
      if (canMove(state, from, t).ok) out.push(t)
    }
    for (let col = 0; col < state.tableau.length; col++) {
      const t: Target = { pile: 'tableau', col }
      if (canMove(state, from, t).ok) out.push(t)
    }
    return out
  }

  /** The best single destination for a tap: a suit pile first, then a column with cards, then an empty column. */
  function autoTarget(state: GameState, from: Source): Target | null {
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
  function explainNoMove(state: GameState, from: Source): string {
    const cards = pickedUp(state, from)
    if (!cards.length) return 'There is no card there.'
    const c = card(cards[0])
    const pile = short(c.suit)
    if (c.value === TOP) {
      return `${Article(label(c))} needs an empty column, or the ${pile} pile once it reaches the ${cardOf(c.suit, TOP - 1).name}.`
    }
    const below = c.value > 1 ? cardOf(c.suit, c.value - 1) : null
    const pileText = below ? `, or the ${pile} pile after the ${below.name}` : `, or straight onto the empty ${pile} pile`
    return `Nowhere for the ${label(c)} yet. It goes on ${namesAt(c.value + 1, c.suit)}${pileText}.`
  }

  function tableauSources(state: GameState): Source[] {
    const out: Source[] = []
    state.tableau.forEach((pile, col) => {
      pile.forEach((c, index) => {
        if (c.up) out.push({ pile: 'tableau', col, index })
      })
    })
    return out
  }

  /** A move that makes progress: to a suit pile, or one that turns over or clears something. */
  function productiveMoves(state: GameState): { from: Source; to: Target; why: string }[] {
    const found: { from: Source; to: Target; why: string }[] = []
    const tops: Source[] = state.tableau
      .map((p, col) => ({ pile: 'tableau' as const, col, index: p.length - 1 }))
      .filter((s) => s.index >= 0)
    if (state.waste.length) tops.unshift({ pile: 'waste' })
    for (const from of tops) {
      for (const service of SUITS) {
        const to: Target = { pile: 'foundation', service }
        if (canMove(state, from, to).ok) {
          found.push({ from, to, why: `${W.promote} the ${label(card(pickedUp(state, from)[0]))} to the ${short(service)} pile.` })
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
            why: `Move the ${label(card(pile[from.index].id))} to free the card underneath.`,
          })
        }
      }
    }
    if (state.waste.length) {
      const from: Source = { pile: 'waste' }
      for (const to of legalTargets(state, from)) {
        if (to.pile === 'tableau') {
          found.push({ from, to, why: `Play the ${label(card(pickedUp(state, from)[0]))} from the waste.` })
        }
      }
    }
    return found
  }

  /**
   * True when turning the stock will bring up a card that can be played. It
   * turns the stock for real on a copy, so with draw three only the cards that
   * actually surface count, and the redeal limit is respected. Two passes are
   * enough: with nothing played in between, every pass repeats the last.
   */
  function stockHasPlay(state: GameState): boolean {
    const limit = 2 * (state.stock.length + state.waste.length + 2)
    let s: GameState = state
    for (let i = 0; i < limit; i++) {
      const next = draw(s)
      if (!next) return false
      s = next
      if (s.waste.length && legalTargets(s, { pile: 'waste' }).length) return true
    }
    return false
  }

  function hint(state: GameState): Hint {
    if (isWon(state)) return { kind: 'none', why: `Every ${W.unit} is home. Well done.` }
    const moves = productiveMoves(state)
    if (moves.length) return { kind: 'move', ...moves[0] }
    if (stockHasPlay(state)) {
      return { kind: 'draw', why: state.stock.length ? 'Turn over a card from the stock.' : 'Turn the waste over and go through the stock again.' }
    }
    return { kind: 'none', why: 'No useful moves left. Undo a few moves or start a new game.' }
  }

  function isStuck(state: GameState): boolean {
    return hint(state).kind === 'none' && !isWon(state)
  }

  /** Ready to finish automatically: nothing hidden and nothing left to draw. */
  function canAutoFinish(state: GameState): boolean {
    return state.stock.length === 0 && state.waste.length === 0 && state.tableau.every((p) => p.every((c) => c.up)) && !isWon(state)
  }

  /** The move the automatic finish makes next: the lowest available card goes up. */
  function autoFinishMove(state: GameState): { from: Source; to: Target } | null {
    let best: { from: Source; to: Target; value: number } | null = null
    state.tableau.forEach((pile, col) => {
      if (!pile.length) return
      const from: Source = { pile: 'tableau', col, index: pile.length - 1 }
      const c = card(pile[pile.length - 1].id)
      const to: Target = { pile: 'foundation', service: c.suit }
      if (canMove(state, from, to).ok && (!best || c.value < best.value)) best = { from, to, value: c.value }
    })
    if (!best) return null
    const { from, to } = best as { from: Source; to: Target }
    return { from, to }
  }

  /** One step of the automatic finish. */
  function autoFinishStep(state: GameState): GameState | null {
    const m = autoFinishMove(state)
    return m ? move(state, m.from, m.to) : null
  }

  return {
    deck,
    rules,
    card,
    cardsAtValue,
    label,
    newGame,
    pickedUp,
    isWon,
    canMove,
    isMistake,
    move,
    draw,
    legalTargets,
    autoTarget,
    explainNoMove,
    productiveMoves,
    hint,
    isStuck,
    canAutoFinish,
    autoFinishMove,
    autoFinishStep,
  }
}
