// All reads and writes of settings, the saved game and the games log go
// through here (SpellRR's "one client lib per domain" rule).

import { useTable, useValue } from 'tinybase/ui-react'
import type { RunSubmit } from '../../shared/api'
import { DEFAULT_SETTINGS, isNation, isPlayOf, LEVELS, setupFor, type GameRecord, type GameSetup, type LabelMode, type Level, type Nation, type Orientation, type SaluteRecord, type Settings } from '../../shared/schema'
import { nationDeck } from '../data/deck'
import type { GameState } from '../game/engine'
import type { Difficulty } from '../../engine/solver'
import type { Action } from '../game/replay'
import { store } from '../store/store'
import { currentNation } from './nation'

export function useSettings(): Settings {
  const labelMode = (useValue('labelMode', store) as LabelMode | undefined) ?? DEFAULT_SETTINGS.labelMode
  const setupRaw = useValue(setupKey(), store)
  const oldColumns = useValue('columns', store)
  const orientation = (useValue('orientation', store) as Orientation | undefined) ?? DEFAULT_SETTINGS.orientation
  const stored = useValue('nation', store)
  const nation = isNation(stored) ? stored : DEFAULT_SETTINGS.nation
  const setup = parseSetup(setupRaw, oldColumns, labelMode, currentNation())
  return { labelMode, orientation, nation, setup }
}

const LABELS: LabelMode[] = ['full', 'abbr', 'insignia']

/** Where a nation's last setup is kept: each nation remembers its own (a UK service means nothing in Australia). */
function setupKey(): string {
  const nation = currentNation()
  return nation === 'au' ? 'setup' : `setup.${nation}`
}

/** A setup read back from the store, checked field by field; anything odd falls back to a level's. */
export function parseSetup(raw: unknown, oldColumns: unknown, labelMode: LabelMode | undefined, nation: Nation): GameSetup {
  if (typeof raw === 'string') {
    try {
      const v = JSON.parse(raw) as Partial<GameSetup>
      const play = isPlayOf(nation, v.play) || v.play === 'cards' ? v.play! : 'tri'
      // Playing cards has no levels: it is always dealt as Custom.
      const level = play === 'cards' ? 0 : ([0, 1, 2, 3, 4, 5] as Level[]).includes(v.level as Level) ? (v.level as Level) : 3
      if (level !== 0) return setupFor(play, level, nation)
      const r = v.rules
      return {
        play,
        level: 0,
        columns: typeof v.columns === 'number' && v.columns >= 5 && v.columns <= 8 ? v.columns : 6,
        labelMode: LABELS.includes(v.labelMode as LabelMode) ? (v.labelMode as LabelMode) : 'full',
        rules: {
          draw: r?.draw === 3 ? 3 : 1,
          redeals: r?.redeals === 0 || r?.redeals === 2 ? r.redeals : null,
          emptyColumn: r?.emptyColumn === 'any' ? 'any' : 'top',
        },
      }
    } catch {
      // fall through
    }
  }
  // Before the new game screen, Settings kept a deal size and a label mode: the
  // nearest level is the one with that many columns, at the labels in use.
  if (oldColumns === undefined || nation !== 'au') return setupFor('tri', 2, nation)
  const level = oldColumns === 5 ? 2 : oldColumns === 7 ? 4 : 3
  const base = setupFor('tri', level, nation)
  return labelMode && labelMode !== base.labelMode ? { ...base, level: 0, labelMode } : base
}

/** Remember the setup for the next new game. A level's setup is rebuilt from the level when read, so retuning a level reaches everyone. */
export function setSetup(setup: GameSetup): void {
  store.setValue(setupKey(), JSON.stringify(setup))
}

export const levelName = (level: Level): string => (level === 0 ? 'Custom' : LEVELS.find((l) => l.value === level)!.name)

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
  /** The version of the nation's deck the game was dealt from; absent means the first deck. */
  deck?: number
  /** What the game was dealt with; absent on games from before the new game screen (tri-service, standard rules). */
  setup?: GameSetup
  /** The solver's rating of the deal; absent or null when it was not proved winnable. */
  difficulty?: Difficulty | null
}

export function loadSavedGame(): SavedGame | null {
  const raw = store.getValue(gameKey())
  if (typeof raw !== 'string') return null
  try {
    const saved = JSON.parse(raw) as SavedGame
    if (!saved?.state?.tableau) return null
    // Card ids are service and value, so a game from another deck would reload
    // with the wrong ranks in it. Drop it rather than show a scrambled table.
    if ((saved.deck ?? 1) !== nationDeck(currentNation()).version) return null
    return saved
  } catch {
    return null
  }
}

export function saveGame(saved: SavedGame | null): void {
  if (saved) store.setValue(gameKey(), JSON.stringify({ ...saved, deck: nationDeck(currentNation()).version }))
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
  // Playing cards is not this nation's ranks: its games are in History, not the record.
  const rows = all.filter((r) => (r.nation ?? 'au') === nation && r.play !== 'cards')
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

/** Per nation, as the saved game is: 'pendingWin' for Australia, 'pendingWin.<nation>' for the rest. */
function pendingKey(): string {
  const n = currentNation()
  return n === 'au' ? 'pendingWin' : `pendingWin.${n}`
}

export function loadPendingWin(): PendingWin | null {
  const raw = store.getValue(pendingKey())
  if (typeof raw !== 'string') return null
  try {
    return JSON.parse(raw) as PendingWin
  } catch {
    return null
  }
}

export function savePendingWin(p: PendingWin | null): void {
  if (p) store.setValue(pendingKey(), JSON.stringify(p))
  else store.delValue(pendingKey())
}

// ── Who salutes? ─────────────────────────────────────────────────────────

/** Keep a finished round of Who salutes? (the 'salute' table). */
export function recordSalute(record: SaluteRecord): void {
  store.addRow('salute', { ...record })
}

/** The best drill in a nation at each card label mode: the lowest score, then the fastest time. */
export function saluteBests(all: SaluteRecord[], nation: Nation): Partial<Record<LabelMode, SaluteRecord>> {
  const out: Partial<Record<LabelMode, SaluteRecord>> = {}
  for (const r of all) {
    if (r.nation !== nation || !r.drill) continue
    const best = out[r.labelMode]
    if (!best || r.score < best.score || (r.score === best.score && r.ms < best.ms)) out[r.labelMode] = r
  }
  return out
}

/** This device's best drills in the nation being played. */
export function useSaluteBests(): Partial<Record<LabelMode, SaluteRecord>> {
  return saluteBests(Object.values(useTable('salute', store)) as unknown as SaluteRecord[], currentNation())
}
