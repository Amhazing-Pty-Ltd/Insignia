// All reads and writes of settings, the saved game and the games log go
// through here (SpellRR's "one client lib per domain" rule).

import { useTable, useValue } from 'tinybase/ui-react'
import type { RunSubmit } from '../../shared/api'
import { DEFAULT_SETTINGS, isNation, type Columns, type GameRecord, type LabelMode, type Nation, type Orientation, type Settings } from '../../shared/schema'
import { DECK_VERSION } from '../data/deck'
import type { GameState } from '../game/engine'
import type { Action } from '../game/replay'
import { store } from '../store/store'
import { currentNation } from './nation'

export function useSettings(): Settings {
  const labelMode = (useValue('labelMode', store) as LabelMode | undefined) ?? DEFAULT_SETTINGS.labelMode
  const columns = (useValue('columns', store) as Columns | undefined) ?? DEFAULT_SETTINGS.columns
  const orientation = (useValue('orientation', store) as Orientation | undefined) ?? DEFAULT_SETTINGS.orientation
  const stored = useValue('nation', store)
  const nation = isNation(stored) ? stored : DEFAULT_SETTINGS.nation
  return { labelMode, columns, orientation, nation }
}

/** The default nation, read once outside React (for routing the bare address). */
export function defaultNation(): Nation {
  const stored = store.getValue('nation')
  return isNation(stored) ? stored : DEFAULT_SETTINGS.nation
}

export function setNation(nation: Nation): void {
  store.setValue('nation', nation)
}

export function setOrientation(orientation: Orientation): void {
  store.setValue('orientation', orientation)
}

export function setLabelMode(mode: LabelMode): void {
  store.setValue('labelMode', mode)
}

export function setColumns(columns: Columns): void {
  store.setValue('columns', columns)
}

/**
 * Where a nation's game in progress is kept. Australia keeps the key it has
 * always had, so games saved before nations existed still load.
 */
function gameKey(): string {
  const nation = currentNation()
  return nation === 'au' ? 'game' : `game.${nation}`
}

export interface SavedGame {
  state: GameState
  seconds: number
  /** Every action since the deal, for the server's replay of a ranked win. */
  log?: Action[]
  /** Set when the server dealt this game (a ranked game). */
  runId?: string | null
  hints?: number
  /** Moves tried and refused. Undo never takes one back. */
  mistakes?: number
  /** The most assisted card mode used during the game. */
  assist?: LabelMode
  /** The deck the game was dealt from (DECK_VERSION); absent means the first deck. */
  deck?: number
}

export function loadSavedGame(): SavedGame | null {
  const raw = store.getValue(gameKey())
  if (typeof raw !== 'string') return null
  try {
    const saved = JSON.parse(raw) as SavedGame
    if (!saved?.state?.tableau) return null
    // Card ids are service and value, so a game from another deck would reload
    // with the wrong ranks in it. Drop it rather than show a scrambled table.
    if ((saved.deck ?? 1) !== DECK_VERSION) return null
    return saved
  } catch {
    return null
  }
}

export function saveGame(saved: SavedGame | null): void {
  if (saved) store.setValue(gameKey(), JSON.stringify({ ...saved, deck: DECK_VERSION }))
  else store.delValue(gameKey())
}

export function recordGame(record: GameRecord): void {
  store.addRow('games', { ...record, nation: record.nation ?? currentNation() })
}

export interface Stats {
  played: number
  won: number
  bestSeconds: number | null
  bestMoves: number | null
  /** Wins with no hints and no mistakes. */
  cleanWins: number
  /** Mistakes a game over the last ten finished games that counted them, or null before any. */
  recentMistakes: number | null
}

/** This device's record in one nation. Each nation keeps its own (a UK win says nothing about ADF rank). */
export function useStats(): Stats {
  return statsFor(Object.values(useTable('games', store)) as unknown as GameRecord[], currentNation())
}

export function statsFor(all: GameRecord[], nation: Nation): Stats {
  const rows = all.filter((r) => (r.nation ?? 'au') === nation)
  const wins = rows.filter((r) => r.won)
  return {
    played: rows.length,
    won: wins.length,
    bestSeconds: wins.length ? Math.min(...wins.map((r) => r.seconds)) : null,
    bestMoves: wins.length ? Math.min(...wins.map((r) => r.moves)) : null,
    cleanWins: wins.filter((r) => r.mistakes === 0 && r.hints === 0).length,
    recentMistakes: (() => {
      const counted = rows.filter((r) => typeof r.mistakes === 'number').sort((a, b) => a.endedAt.localeCompare(b.endedAt)).slice(-10)
      return counted.length ? counted.reduce((n, r) => n + r.mistakes!, 0) / counted.length : null
    })(),
  }
}

/** A ranked win the server has not acknowledged yet (offline, or signed out). Sent again when possible. */
export interface PendingWin {
  runId: string
  submit: RunSubmit
}

export function loadPendingWin(): PendingWin | null {
  const raw = store.getValue('pendingWin')
  if (typeof raw !== 'string') return null
  try {
    return JSON.parse(raw) as PendingWin
  } catch {
    return null
  }
}

export function savePendingWin(p: PendingWin | null): void {
  if (p) store.setValue('pendingWin', JSON.stringify(p))
  else store.delValue('pendingWin')
}
