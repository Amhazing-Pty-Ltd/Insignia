// All reads and writes of settings, the saved game and the games log go
// through here (SpellRR's "one client lib per domain" rule).

import { useTable, useValue } from 'tinybase/ui-react'
import { DEFAULT_SETTINGS, type Columns, type GameRecord, type LabelMode, type Orientation, type Settings } from '../../shared/schema'
import type { GameState } from '../game/engine'
import { store } from '../store/store'

export function useSettings(): Settings {
  const labelMode = (useValue('labelMode', store) as LabelMode | undefined) ?? DEFAULT_SETTINGS.labelMode
  const columns = (useValue('columns', store) as Columns | undefined) ?? DEFAULT_SETTINGS.columns
  const orientation = (useValue('orientation', store) as Orientation | undefined) ?? DEFAULT_SETTINGS.orientation
  return { labelMode, columns, orientation }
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

export interface SavedGame {
  state: GameState
  seconds: number
}

export function loadSavedGame(): SavedGame | null {
  const raw = store.getValue('game')
  if (typeof raw !== 'string') return null
  try {
    const saved = JSON.parse(raw) as SavedGame
    if (!saved?.state?.tableau) return null
    return saved
  } catch {
    return null
  }
}

export function saveGame(saved: SavedGame | null): void {
  if (saved) store.setValue('game', JSON.stringify(saved))
  else store.delValue('game')
}

export function recordGame(record: GameRecord): void {
  store.addRow('games', { ...record })
}

export interface Stats {
  played: number
  won: number
  bestSeconds: number | null
  bestMoves: number | null
}

export function useStats(): Stats {
  const rows = Object.values(useTable('games', store)) as unknown as GameRecord[]
  const wins = rows.filter((r) => r.won)
  return {
    played: rows.length,
    won: wins.length,
    bestSeconds: wins.length ? Math.min(...wins.map((r) => r.seconds)) : null,
    bestMoves: wins.length ? Math.min(...wins.map((r) => r.moves)) : null,
  }
}
