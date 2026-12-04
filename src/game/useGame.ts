// Game controller: state, undo, selection, messages, timer, saving.

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Columns, LabelMode } from '../../shared/schema'
import { cardDef } from '../data/deck'
import { loadSavedGame, recordGame, saveGame } from '../lib/progress'
import {
  autoFinishStep,
  autoTarget,
  canAutoFinish,
  canMove,
  draw,
  explainNoMove,
  hint as findHint,
  isWon,
  label,
  legalTargets,
  move,
  newGame,
  pickedUp,
  type GameState,
  type Source,
  type Target,
} from './engine'
import { randomSeed } from './rng'

export type Tone = 'info' | 'good' | 'warn'
export interface Message {
  text: string
  tone: Tone
}

export interface Highlight {
  from?: Source
  to?: Target[]
}

const WELCOME: Message = {
  text: 'Tap a card to pick it up, then tap where it goes. Tap it twice to send it to its best spot.',
  tone: 'info',
}

const MODE_MESSAGE: Record<LabelMode, string> = {
  full: 'Training: every card shows its rank, and legal moves light up.',
  abbr: 'Standard: cards show abbreviations only.',
  insignia: 'Insignia only: read each rank from its badge.',
}

function sameSource(a: Source, b: Source): boolean {
  if (a.pile !== b.pile) return false
  if (a.pile === 'foundation' && b.pile === 'foundation') return a.service === b.service
  if (a.pile === 'tableau' && b.pile === 'tableau') return a.col === b.col && a.index === b.index
  return true
}

function targetFor(src: Source): Target | null {
  if (src.pile === 'tableau') return { pile: 'tableau', col: src.col }
  if (src.pile === 'foundation') return { pile: 'foundation', service: src.service }
  return null
}

export function useGame(columns: Columns, labelMode: LabelMode) {
  const saved = useRef(loadSavedGame())
  const [state, setState] = useState<GameState>(() => saved.current?.state ?? newGame(randomSeed(), columns))
  const [seconds, setSeconds] = useState(saved.current?.seconds ?? 0)
  const [history, setHistory] = useState<GameState[]>([])
  const [selected, setSelected] = useState<Source | null>(null)
  const [highlight, setHighlight] = useState<Highlight>({})
  const [message, setMessage] = useState<Message>(saved.current ? { text: 'Welcome back. Your game is where you left it.', tone: 'info' } : WELCOME)
  const [wonAt, setWonAt] = useState<{ moves: number; seconds: number } | null>(null)
  const won = isWon(state)

  // A message written under one label mode can name a card the new mode hides.
  const firstMode = useRef(labelMode)
  useEffect(() => {
    if (labelMode === firstMode.current) return
    firstMode.current = labelMode
    setSelected(null)
    setHighlight({})
    setMessage({ text: MODE_MESSAGE[labelMode], tone: 'info' })
  }, [labelMode])

  // Timer: runs once the first move is made, pauses when the tab is hidden.
  useEffect(() => {
    if (won || state.moves === 0) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setSeconds((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [won, state.moves === 0])

  // Save the game in progress.
  useEffect(() => {
    saveGame(won ? null : { state, seconds })
  }, [state, seconds, won])

  const apply = useCallback(
    (next: GameState, msg?: Message) => {
      setHistory((h) => [...h.slice(-300), state])
      setState(next)
      setSelected(null)
      setHighlight({})
      if (msg) setMessage(msg)
      if (isWon(next)) {
        setWonAt({ moves: next.moves, seconds })
        recordGame({ seed: next.seed, columns: next.tableau.length, labelMode, won: true, moves: next.moves, seconds, endedAt: new Date().toISOString() })
        setMessage({ text: 'Every rank is home. Well done.', tone: 'good' })
      }
    },
    [state, seconds, labelMode],
  )

  const select = useCallback(
    (src: Source | null) => {
      setSelected(src)
      if (!src) {
        setHighlight({})
        return
      }
      // Training mode shows where the card can go.
      setHighlight(labelMode === 'full' ? { to: legalTargets(state, src) } : {})
      const ids = pickedUp(state, src)
      if (ids.length) {
        const card = cardDef(ids[0])
        const what = labelMode === 'insignia' ? 'a card' : `the ${label(card)}`
        setMessage({ text: `Picked up ${what}${ids.length > 1 ? ` and ${ids.length - 1} below it` : ''}. Tap where it goes.`, tone: 'info' })
      }
    },
    [state, labelMode],
  )

  const tryMove = useCallback(
    (from: Source, to: Target) => {
      const verdict = canMove(state, from, to)
      if (!verdict.ok) {
        setMessage({ text: verdict.reason, tone: 'warn' })
        setSelected(null)
        setHighlight({})
        return
      }
      const next = move(state, from, to)
      if (next) apply(next, { text: ' ', tone: 'info' })
    },
    [state, apply],
  )

  const autoMove = useCallback(
    (from: Source) => {
      const to = autoTarget(state, from)
      if (!to) {
        setMessage({ text: explainNoMove(state, from), tone: 'warn' })
        setSelected(null)
        setHighlight({})
        return
      }
      tryMove(from, to)
    },
    [state, tryMove],
  )

  const tapCard = useCallback(
    (src: Source) => {
      if (won) return
      if (selected) {
        if (sameSource(selected, src)) return autoMove(src)
        const to = targetFor(src)
        if (to && !(selected.pile === 'tableau' && to.pile === 'tableau' && selected.col === to.col)) return tryMove(selected, to)
      }
      if (pickedUp(state, src).length === 0) {
        setMessage({ text: 'That card is face down. Move the cards on top of it to turn it over.', tone: 'info' })
        return
      }
      select(src)
    },
    [won, selected, state, autoMove, tryMove, select],
  )

  const tapTarget = useCallback(
    (to: Target) => {
      if (won) return
      if (!selected) {
        setMessage({
          text:
            to.pile === 'tableau'
              ? 'An empty column takes a four-star officer: Admiral, General or Air Chief Marshal.'
              : 'Each service pile is built up from that service’s most junior rank in the deck.',
          tone: 'info',
        })
        return
      }
      tryMove(selected, to)
    },
    [won, selected, tryMove],
  )

  const tapStock = useCallback(() => {
    if (won) return
    const next = draw(state)
    if (!next) {
      setMessage({ text: 'The stock and waste are both empty.', tone: 'info' })
      return
    }
    apply(next, state.stock.length === 0 ? { text: 'Turned the waste over. Back through the stock.', tone: 'info' } : undefined)
  }, [won, state, apply])

  const undo = useCallback(() => {
    if (!history.length || won) return
    setState(history[history.length - 1])
    setHistory((h) => h.slice(0, -1))
    setSelected(null)
    setHighlight({})
    setMessage({ text: 'Undone.', tone: 'info' })
  }, [history, won])

  const showHint = useCallback(() => {
    const h = findHint(state)
    setSelected(null)
    if (h.kind === 'move') setHighlight({ from: h.from, to: [h.to] })
    else setHighlight({})
    setMessage({ text: h.why, tone: h.kind === 'none' ? 'warn' : 'info' })
  }, [state])

  const startNew = useCallback(
    (cols: Columns = columns) => {
      if (!won && state.moves > 0) {
        recordGame({ seed: state.seed, columns: state.tableau.length, labelMode, won: false, moves: state.moves, seconds, endedAt: new Date().toISOString() })
      }
      setState(newGame(randomSeed(), cols))
      setSeconds(0)
      setHistory([])
      setSelected(null)
      setHighlight({})
      setWonAt(null)
      setMessage(WELCOME)
    },
    [columns, won, state, labelMode, seconds],
  )

  const finishable = canAutoFinish(state)
  const finish = useCallback(() => {
    let s = state
    let guard = 0
    while (!isWon(s) && guard++ < 60) {
      const next = autoFinishStep(s)
      if (!next) break
      s = next
    }
    if (s !== state) apply(s)
  }, [state, apply])

  return {
    state,
    seconds,
    selected,
    highlight,
    message,
    won,
    wonAt,
    canUndo: history.length > 0 && !won,
    finishable,
    tapCard,
    tapTarget,
    tapStock,
    autoMove,
    undo,
    showHint,
    startNew,
    finish,
    dismissWin: () => setWonAt(null),
  }
}
