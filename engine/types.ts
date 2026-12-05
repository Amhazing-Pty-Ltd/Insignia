// The engine's vocabulary: decks, rules, game state and actions.
//
// The engine knows nothing about any particular deck. A deck is a set of suits
// and an ordered list of cards valued 1 (the Ace) to `topValue` (the King);
// Insignia's decks are national rank sets whose suits are military services.
// Everything here is plain data, so a deck can come from config files.

/** One suit: for Insignia, a service (Navy, Army, Air Force, Marines). */
export interface SuitInfo {
  id: string
  /** Full name, e.g. "Royal Australian Navy". */
  name: string
  /** Short name used in sentences and on piles, e.g. "Navy". */
  short: string
  /** The suit's colour (badges, pile outlines). */
  colour: string
  /**
   * Stacking group. A card goes on one from another group. Left out, each suit
   * is its own group (Insignia's services); a classic deck sets "red" and
   * "black", which is Klondike's alternating colours.
   */
  group?: string
}

/** What the engine needs to know about a card. */
export interface EngineCard {
  id: string
  suit: string
  /** 1 (Ace) … deck.topValue (King). Exactly one card per suit per value. */
  value: number
  /** What the card is called in sentences, e.g. "Lieutenant Commander". */
  name: string
  /** An optional code shown after the name, e.g. "O-4". */
  code?: string
}

/**
 * The words the engine's explanations use, so a deck that is not military
 * still reads naturally. Insignia's: pile "service pile", suit "service",
 * unit "rank", top "four-star officer".
 */
export interface Vocabulary {
  /** What a foundation is called: "service pile". */
  pile: string
  /** One suit: "service". */
  suit: string
  /** Several suits: "services". */
  suits: string
  /** One card's standing: "rank". */
  unit: string
  /** The top card, without an article: "four-star officer". */
  top: string
  /** Why the top card can only go to an empty column, ending "… so they need": "nobody outranks them, so they need". */
  topReason: string
  /** What a foundation starts with: "most junior rank in the deck". */
  bottom: string
  /** The verb for sending a card to its pile: "Promote". */
  promote: string
  /** Several groups, when suits share them: "colours". */
  groups?: string
}

export interface Deck {
  id: string
  /** Moves whenever the cards change, so saves and results from an older deck can be told apart. */
  version: number
  /** In display order; this is also the order of the foundations. */
  suits: SuitInfo[]
  /** The cards in a fixed order. The shuffle starts from this order, so changing it changes every deal. */
  cards: EngineCard[]
  topValue: number
  words: Vocabulary
}

/** House rules. STANDARD_RULES is the only set a ranked game may use. */
export interface Rules {
  /** Cards turned from the stock at a time (only the top one plays). */
  draw: 1 | 3
  /** Times the waste may be turned back into the stock; null for no limit. */
  redeals: number | null
  /** What may go into an empty column: only the top value (the King), or any card or run. */
  emptyColumn: 'top' | 'any'
}

export const STANDARD_RULES: Rules = Object.freeze({ draw: 1, redeals: null, emptyColumn: 'top' }) as Rules

export function isStandard(rules: Rules): boolean {
  return rules.draw === STANDARD_RULES.draw && rules.redeals === STANDARD_RULES.redeals && rules.emptyColumn === STANDARD_RULES.emptyColumn
}

export interface TabCard {
  id: string
  up: boolean
}

export interface GameState {
  seed: number
  /** Top of pile = last element. */
  stock: string[]
  /** Top of pile = last element. */
  waste: string[]
  /** One pile per suit id, in the deck's suit order. */
  foundations: Record<string, string[]>
  tableau: TabCard[][]
  moves: number
  passes: number
}

// The suit field is called `service` for compatibility: Insignia's saved
// games, undo history and ranked move logs already use that key.
export type Source =
  | { pile: 'waste' }
  | { pile: 'foundation'; service: string }
  | { pile: 'tableau'; col: number; index: number }

export type Target = { pile: 'foundation'; service: string } | { pile: 'tableau'; col: number }

export type Verdict = { ok: true } | { ok: false; reason: string }

export type Hint =
  | { kind: 'move'; from: Source; to: Target; why: string }
  | { kind: 'draw'; why: string }
  | { kind: 'none'; why: string }

/**
 * One player action: turn the stock, move cards from a source to a target, or
 * a mistake: a move the player tried and the engine refused. A mistake changes
 * nothing on the table; the replay checks that it really was refused.
 */
export type Action = { t: 'd' } | { t: 'm'; from: Source; to: Target } | { t: 'x'; from: Source; to: Target }
