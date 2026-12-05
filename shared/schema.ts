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

export type Columns = 5 | 6 | 7

export const COLUMN_OPTIONS: { value: Columns; label: string; help: string }[] = [
  { value: 5, label: 'Recruit', help: 'Five columns: an easier deal.' },
  { value: 6, label: 'Standard', help: 'Six columns.' },
  { value: 7, label: 'Veteran', help: 'Seven columns: more cards face down.' },
]

export interface Settings {
  labelMode: LabelMode
  columns: Columns
  orientation: Orientation
}

export const DEFAULT_SETTINGS: Settings = { labelMode: 'full', columns: 6, orientation: 'vertical' }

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
  /** ISO timestamp. */
  endedAt: string
}

export const STORE_DB_NAME = 'insignia'
