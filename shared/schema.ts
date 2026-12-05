// Shared types and defaults for the on-device store (and, later, the Worker).
//
// The TinyBase store holds:
//   values  → settings and the game in progress
//   tables  → `games`: one row per finished or abandoned game (stats derive from it)

/** How much the cards tell you: the training wheels fade as you learn. */
export type LabelMode = 'full' | 'abbr' | 'insignia'

export const LABEL_MODES: { value: LabelMode; label: string; help: string }[] = [
  { value: 'full', label: 'Training', help: 'Card values and abbreviations on every card. Legal moves light up.' },
  { value: 'abbr', label: 'Standard', help: 'Abbreviations only.' },
  { value: 'insignia', label: 'Insignia only', help: 'Just the badge. Read the rank from the insignia.' },
]

/** Which way the rank board sits on a card. */
export type Orientation = 'vertical' | 'horizontal'

export const ORIENTATIONS: { value: Orientation; label: string; help: string }[] = [
  { value: 'vertical', label: 'Vertical', help: 'The rank board stands upright on each card.' },
  { value: 'horizontal', label: 'Horizontal', help: 'The rank board lies on its side: a bigger badge on a small screen.' },
]

/** Columns a tri-service ranked game may deal. Each play's sizes are rankedColumns(play). */
export type Columns = 5 | 6 | 7

/**
 * What a game is played with: all three services, one service in four
 * playing-card suits, or an ordinary deck of playing cards ('cards', from the
 * menu: practice only, never ranked, and not one of PLAYS).
 */
export type Play = 'tri' | 'navy' | 'army' | 'raaf' | 'cards'

export const PLAYS: { value: Play; label: string; help: string }[] = [
  { value: 'tri', label: 'Tri-service', help: 'Navy, Army and Air Force as the three suits. Stack each rank on the next one up from another service: the equivalence game.' },
  { value: 'navy', label: 'Navy', help: 'Navy ranks only, in spades, hearts, diamonds and clubs. Stack red on black: learn one service’s ladder.' },
  { value: 'army', label: 'Army', help: 'Army ranks only, in spades, hearts, diamonds and clubs. Stack red on black: learn one service’s ladder.' },
  { value: 'raaf', label: 'Air Force', help: 'Air Force ranks only, in spades, hearts, diamonds and clubs. Stack red on black: learn one service’s ladder.' },
]

/** House rules, the engine's `Rules`. Only the standard set (draw 1, unlimited passes, King to an empty column) is ranked. */
export interface HouseRules {
  draw: 1 | 3
  /** Times the waste may go back into the stock; null for no limit. */
  redeals: number | null
  emptyColumn: 'top' | 'any'
}

export const STANDARD_HOUSE_RULES: HouseRules = { draw: 1, redeals: null, emptyColumn: 'top' }

export const isStandardRules = (r: HouseRules): boolean => r.draw === 1 && r.redeals === null && r.emptyColumn === 'top'

/** 1 (easiest) to 5, or 0 for Custom. */
export type Level = 0 | 1 | 2 | 3 | 4 | 5

export interface LevelDef {
  value: Exclude<Level, 0>
  name: string
  help: string
  /** Tri-service columns; a single-service deal adds one (four suits play easier, docs/design.md). */
  columns: number
  labelMode: LabelMode
  rules: HouseRules
}

/**
 * The five levels (Harry's play-test ask, 20261205), each a step harder than
 * the last. The greedy hint bot's tri-service win rates (docs/design.md) run
 * 88%, 38%, 19%, 7% and 7%; Elite is Veteran with the labels gone, so the
 * difference is the reading, which the bot cannot measure.
 */
export const LEVELS: LevelDef[] = [
  { value: 1, name: 'Recruit', columns: 5, labelMode: 'full', rules: { draw: 1, redeals: null, emptyColumn: 'any' }, help: 'Every card labelled, legal moves light up, and any card may fill an empty column. Practice: not ranked.' },
  { value: 2, name: 'Trained', columns: 5, labelMode: 'full', rules: STANDARD_HOUSE_RULES, help: 'Every card labelled and legal moves light up. Only a four-star officer fills an empty column.' },
  { value: 3, name: 'Standard', columns: 6, labelMode: 'abbr', rules: STANDARD_HOUSE_RULES, help: 'Abbreviations only, and one more column.' },
  { value: 4, name: 'Veteran', columns: 7, labelMode: 'abbr', rules: STANDARD_HOUSE_RULES, help: 'Abbreviations only, and another column: more of the deck face down.' },
  { value: 5, name: 'Elite', columns: 7, labelMode: 'insignia', rules: STANDARD_HOUSE_RULES, help: 'Veteran’s columns and the badge alone. Read every rank from its insignia, and tap where each card goes.' },
]

/** Everything a deal is made from. Remembered, so the next new game starts where the last one did. */
export interface GameSetup {
  play: Play
  level: Level
  columns: number
  labelMode: LabelMode
  rules: HouseRules
}

/** The setup a level gives for a kind of game. */
export function setupFor(play: Play, level: Exclude<Level, 0>): GameSetup {
  const l = LEVELS.find((x) => x.value === level)!
  return { play, level, columns: l.columns + (play === 'tri' ? 0 : 1), labelMode: l.labelMode, rules: { ...l.rules } }
}

export const DEFAULT_SETUP: GameSetup = setupFor('tri', 2)

/**
 * Classic patience with an ordinary deck (Harry, 20261206; the menu's
 * Playing cards): seven columns and the standard rules. Practice only.
 */
export const CARDS_SETUP: GameSetup = { play: 'cards', level: 0, columns: 7, labelMode: 'abbr', rules: STANDARD_HOUSE_RULES }

export const DEFAULT_SETTINGS: Settings = { labelMode: 'full', orientation: 'vertical', nation: 'au', setup: DEFAULT_SETUP }

export const isPlay = (v: unknown): v is Play => PLAYS.some((p) => p.value === v)

/**
 * The deal sizes with leaderboards: Trained to Elite's columns. A single-service
 * game deals one more column, so its boards are 6, 7 and 8.
 */
export const rankedColumns = (play: Play): number[] => (play === 'tri' ? [5, 6, 7] : play === 'cards' ? [] : [6, 7, 8])

/** A ranked deal: the standard rules and a deal size with a board. Recruit and Custom house rules are practice. */
export const isRankable = (s: Pick<GameSetup, 'play' | 'columns' | 'rules'>): boolean =>
  isStandardRules(s.rules) && rankedColumns(s.play).includes(s.columns)

/** The levels with leaderboards: Trained to Elite (Recruit is practice). */
export type BoardLevel = 2 | 3 | 4 | 5

export const BOARD_LEVELS: BoardLevel[] = [2, 3, 4, 5]

/**
 * The board a ranked win goes on: the hardest level whose deal and card
 * labels it matched or beat (Harry, 20261206: boards by level, not columns).
 * Columns count from the tri-service deal, as a single-service game deals one
 * more. Seven columns played with Training labels goes on Trained; six
 * columns from the badges alone goes on Standard. Worker/boards.ts says the
 * same in SQL, and a test holds the two together.
 */
export function boardLevel(play: Play, columns: number, labelMode: LabelMode): BoardLevel {
  const c = columns - (play === 'tri' ? 0 : 1)
  const reads = labelMode !== 'full'
  if (c >= 7 && labelMode === 'insignia') return 5
  if (c >= 7 && reads) return 4
  if (c >= 6 && reads) return 3
  return 2
}

export const levelName = (level: Level): string => (level === 0 ? 'Custom' : LEVELS.find((l) => l.value === level)!.name)

export const isBoardLevel = (v: unknown): v is BoardLevel => BOARD_LEVELS.includes(v as BoardLevel)

/** "Navy" or "tri-service", for sentences about a board. */
export const playName = (play: Play): string => (play === 'tri' ? 'tri-service' : play === 'cards' ? 'playing-card' : PLAYS.find((p) => p.value === play)!.label)

/**
 * A nation's deck, at its own address (`/au`). Australia is the only one so
 * far; the United Kingdom and then Canada follow (docs/plan-nations-engine.md).
 */
export type Nation = 'au'

export const NATIONS: { value: Nation; label: string; flag: string }[] = [{ value: 'au', label: 'Australia', flag: 'AU' }]

export const isNation = (v: unknown): v is Nation => NATIONS.some((n) => n.value === v)

export interface Settings {
  /** The card labels in use; a new game sets them from its level, and Settings can change them mid-game. */
  labelMode: LabelMode
  orientation: Orientation
  /** The nation the bare address opens. A nation's own address always opens that nation. */
  nation: Nation
  /** The last new game's setup, which the new game screen starts from. */
  setup: GameSetup
}

/** A row in the `games` table. */
export interface GameRecord {
  seed: number
  columns: number
  labelMode: LabelMode
  won: boolean
  moves: number
  seconds: number
  /** Moves tried and refused; absent on games from before v0.2. */
  mistakes?: number
  hints?: number
  /** The nation the game was played in; absent on games from before nations, which were all Australian. */
  nation?: Nation
  /** Tri-service or one service; absent means tri-service. */
  play?: Play
  /** The level (0 Custom); absent on games from before levels. */
  level?: Level
  /** Draw three, pass limits or any card into an empty column were on. */
  houseRules?: boolean
  /** The solver's rating of the deal, when it was proved winnable; absent on games from before the solver. */
  difficulty?: 'easy' | 'medium' | 'hard'
  /** ISO timestamp. */
  endedAt: string
}

export const STORE_DB_NAME = 'insignia'

/** "Standard, tri-service" or "Custom, Navy": the level and what it is played with. */
export function levelLabelOf(s: Pick<GameSetup, 'play' | 'level'>): string {
  if (s.play === 'cards') return 'Playing cards'
  const level = s.level === 0 ? 'Custom' : LEVELS.find((l) => l.value === s.level)!.name
  const play = s.play === 'tri' ? 'tri-service' : PLAYS.find((p) => p.value === s.play)!.label
  return `${level}, ${play}`
}
