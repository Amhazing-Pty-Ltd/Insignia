// Game controller: state, undo, selection, messages, timer, saving, and ranked
// play (a deal from the server, and the move log it replays to check a win).

import { useCallback, useEffect, useRef, useState } from 'react'
import type { RunResult } from '../../shared/api'
import { isRankable, isStandardRules, levelLabelOf, playName, rankedColumns, STANDARD_HOUSE_RULES, type GameSetup, type LabelMode } from '../../shared/schema'
import { api, ApiError, clock } from '../lib/api'
import { currentNation } from '../lib/nation'
import { loadPendingWin, loadSavedGame, recordGame, saveGame, savePendingWin, setLabelMode, setSetup, type PendingWin } from '../lib/progress'
import { gameEngine, type GameState, type Hint, type Source, type Target } from './engine'
import type { Action } from './replay'
import { dealWinnable, firstDeal, solveFrom } from './dealer'
import { joinWords, rankExamples } from '../data/deck'
import { MODULES } from '../../shared/nations'
import type { Difficulty, DealPick } from '../../engine/solver'

export type Tone = 'info' | 'good' | 'warn'
export interface Message {
  text: string
  tone: Tone
}

export interface Highlight {
  from?: Source
  to?: Target[]
}

/** Where a ranked win stands with the server. */
export type Submission =
  | { status: 'none' }
  | { status: 'checking' }
  | { status: 'done'; result: RunResult }
  /** Saved on the device; sent again when online and signed in. */
  | { status: 'waiting'; error: string }
  | { status: 'failed'; error: string }

/** Time between cards when Finish plays them home: each slide takes 0.18 s (index.css), so one lands before the next leaves. */
const FINISH_STEP_MS = 220

const WELCOME: Message = {
  text: 'Tap a card to pick it up, then tap where it goes. Tap it twice to send it to its best spot. Tap the table to put it down.',
  tone: 'info',
}

const RANKED_WELCOME: Message = {
  text: 'Ranked game: the server times it from the deal. Tap a card to pick it up, then tap where it goes.',
  tone: 'info',
}

const MODE_MESSAGE: Record<LabelMode, string> = {
  full: 'Training: every card shows its rank, and legal moves light up.',
  abbr: 'Standard: cards show abbreviations only.',
  insignia: 'Insignia only: read each rank from its badge.',
}

/** Most assisted first. A ranked game is shown on the boards under the most assisted mode it used. */
const ASSIST_ORDER: LabelMode[] = ['full', 'abbr', 'insignia']
const moreAssisted = (a: LabelMode, b: LabelMode): LabelMode => (ASSIST_ORDER.indexOf(a) <= ASSIST_ORDER.indexOf(b) ? a : b)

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

/** What the deal message says about how the deal was chosen. */
function dealNote(pick: Pick<DealPick, 'outcome' | 'difficulty'>): string {
  if (pick.outcome !== 'won') return 'No deal was proved winnable in time, so this one may not come out.'
  return pick.difficulty ? `A winnable deal, rated ${pick.difficulty}.` : 'A winnable deal.'
}

/** Exactly this position, columns in place: a solver line is only good for the position it was found from. */
const exactKey = (s: GameState): string => JSON.stringify([s.tableau, s.stock, s.waste, s.foundations, s.passes])

/** What a game record keeps of its setup. */
function recordSetup(s: GameSetup): { play: GameSetup['play']; level: GameSetup['level']; houseRules?: boolean } {
  return isStandardRules(s.rules) ? { play: s.play, level: s.level } : { play: s.play, level: s.level, houseRules: true }
}

/** Why a setup cannot be ranked, for the deal message. */
function practiceWhy(s: GameSetup): string {
  if (s.play === 'cards') return 'an ordinary deck has no leaderboard'
  if (s.level === 1) return 'Recruit lets any card into an empty column'
  if (!isStandardRules(s.rules)) return 'house rules are on'
  return `${playName(s.play, currentNation())} boards are ${rankedColumns(s.play, currentNation()).join(', ')} columns`
}

interface Past {
  state: GameState
  logLength: number
}

/**
 * @param ranked signed in and online on a server with accounts: new deals come
 *   from the server and wins are sent to it.
 */
export function useGame(nextSetup: GameSetup, labelMode: LabelMode, ranked: boolean) {
  // Read once: a ref's initial argument would re-parse the saved game on every render.
  const [savedOnce] = useState(loadSavedGame)
  const saved = useRef(savedOnce)
  // The setup the game on the table was dealt with. A game saved before setups
  // existed was tri-service under the standard rules.
  const [setup, setGameSetup] = useState<GameSetup>(() => {
    const s = saved.current
    if (!s) return nextSetup
    return s.setup ?? { play: 'tri', level: 0, columns: s.state.tableau.length, labelMode, rules: STANDARD_HOUSE_RULES }
  })
  const engine = gameEngine(setup.play, setup.rules, currentNation())
  const { autoFinishMove, autoTarget, canAutoFinish, canMove, draw, explainNoMove, isMistake, isWon, legalTargets, move, pickedUp, productiveMoves } = engine
  const findHint = engine.hint
  // The first deal on a device comes from a list of proved deals, as the
  // solver worker could not answer before the table is drawn.
  const first = useRef(saved.current ? null : firstDeal(setup, currentNation()))
  const [state, setState] = useState<GameState>(() => saved.current?.state ?? engine.newGame(first.current!.seed, setup.columns))
  const [difficulty, setDifficulty] = useState<Difficulty | null>(saved.current ? (saved.current.difficulty ?? null) : first.current!.difficulty)
  /** The solver's winning line, position by position, while the player follows it. */
  const plan = useRef<{ keys: string[]; path: Action[] } | null>(null)
  const stateRef = useRef(state)
  stateRef.current = state
  const [seconds, setSeconds] = useState(saved.current?.seconds ?? 0)
  const [log, setLog] = useState<Action[]>(saved.current?.log ?? [])
  const [runId, setRunId] = useState<string | null>(saved.current?.runId ?? null)
  const [hints, setHints] = useState(saved.current?.hints ?? 0)
  const [mistakes, setMistakes] = useState(saved.current?.mistakes ?? 0)
  const [assist, setAssist] = useState<LabelMode>(() => moreAssisted(saved.current?.assist ?? labelMode, labelMode))
  const [history, setHistory] = useState<Past[]>([])
  const [selected, setSelected] = useState<Source | null>(null)
  const [highlight, setHighlight] = useState<Highlight>({})
  const [message, setMessage] = useState<Message>(saved.current ? { text: 'Welcome back. Your game is where you left it.', tone: 'info' } : WELCOME)
  const [wonAt, setWonAt] = useState<{ moves: number; seconds: number; mistakes: number; hints: number } | null>(null)
  const [submission, setSubmission] = useState<Submission>({ status: 'none' })
  const [dealing, setDealing] = useState(false)
  const [finishing, setFinishing] = useState(false)
  /** Dealing, or Finish playing the cards home: taps wait. */
  const busy = dealing || finishing
  const dealingRef = useRef(false)
  const rankedRef = useRef(ranked)
  rankedRef.current = ranked
  const won = isWon(state)

  // A message written under one label mode can name a card the new mode hides.
  const firstMode = useRef(labelMode)
  useEffect(() => {
    if (labelMode === firstMode.current) return
    firstMode.current = labelMode
    setAssist((a) => moreAssisted(a, labelMode))
    setSelected(null)
    setHighlight({})
    setMessage({ text: MODE_MESSAGE[labelMode], tone: 'info' })
  }, [labelMode])

  // Timer: runs once the first move is made, pauses when the tab is hidden.
  // (A ranked game's official time is the server's, from the deal.)
  useEffect(() => {
    if (won || state.moves === 0) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') setSeconds((s) => s + 1)
    }, 1000)
    return () => window.clearInterval(id)
  }, [won, state.moves === 0])

  // Save the game in progress.
  useEffect(() => {
    saveGame(won ? null : { state, seconds, log, runId, hints, mistakes, assist, setup, difficulty })
  }, [state, seconds, won, log, runId, hints, mistakes, assist, setup, difficulty])

  const sendWin = useCallback((pending: PendingWin, later: boolean) => {
    savePendingWin(pending)
    setSubmission({ status: 'checking' })
    api
      .submitRun(pending.runId, pending.submit)
      .then((result) => {
        savePendingWin(null)
        setSubmission({ status: 'done', result })
        if (later) setMessage({ text: `Your ranked win from earlier is recorded: ${clock(result.ms)}.`, tone: 'good' })
      })
      .catch((e: unknown) => {
        const err = e instanceof ApiError ? e : new ApiError(0, 'Something went wrong.')
        if (err.status === 0 || err.status >= 500) {
          setSubmission({ status: 'waiting', error: 'Could not reach the server. The win is saved on this device and goes in when you are back online; the server keeps timing until then.' })
        } else if (err.status === 401) {
          setSubmission({ status: 'waiting', error: 'Sign in again to record this win. It is saved on this device.' })
        } else {
          savePendingWin(null)
          setSubmission({ status: 'failed', error: err.message })
        }
      })
  }, [])

  // A win that could not be sent before goes in once we are signed in and online.
  useEffect(() => {
    if (!ranked) return
    const pending = loadPendingWin()
    if (pending) sendWin(pending, true)
  }, [ranked, sendWin])

  const apply = useCallback(
    (next: GameState, actions: Action[], msg?: Message) => {
      const nextLog = [...log, ...actions]
      setHistory((h) => [...h.slice(-300), { state, logLength: log.length }])
      setState(next)
      setLog(nextLog)
      setSelected(null)
      setHighlight({})
      if (msg) setMessage(msg)
      if (isWon(next)) {
        setWonAt({ moves: next.moves, seconds, mistakes, hints })
        recordGame({ ...recordSetup(setup), ...(difficulty ? { difficulty } : {}), seed: next.seed, columns: next.tableau.length, labelMode, won: true, moves: next.moves, seconds, mistakes, hints, endedAt: new Date().toISOString() })
        setMessage({ text: setup.play === 'cards' ? 'Every card is home. Well done.' : 'Every rank is home. Well done.', tone: 'good' })
        if (runId) sendWin({ runId, submit: { log: nextLog, labelMode: assist, hints, mistakes } }, false)
      }
    },
    [state, log, seconds, labelMode, runId, assist, hints, mistakes, sendWin, setup, isWon, difficulty],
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
        const what = labelMode === 'insignia' ? 'a card' : `the ${engine.label(engine.card(ids[0]))}`
        setMessage({ text: `Picked up ${what}${ids.length > 1 ? ` and ${ids.length - 1} below it` : ''}. Tap where it goes, or tap the table to put it down.`, tone: 'info' })
      }
    },
    [state, labelMode, engine, legalTargets, pickedUp],
  )

  const tryMove = useCallback(
    (from: Source, to: Target) => {
      const verdict = canMove(state, from, to)
      if (!verdict.ok) {
        // A refused move is a mistake: counted, and logged so the server can check it.
        if (isMistake(state, from, to)) {
          setMistakes((n) => n + 1)
          setLog((l) => [...l, { t: 'x', from, to }])
        }
        setMessage({ text: verdict.reason, tone: 'warn' })
        setSelected(null)
        setHighlight({})
        return
      }
      const next = move(state, from, to)
      if (next) apply(next, [{ t: 'm', from, to }], { text: ' ', tone: 'info' })
    },
    [state, apply, canMove, isMistake, move],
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
    [state, tryMove, autoTarget, explainNoMove],
  )

  const tapCard = useCallback(
    (src: Source) => {
      if (won || busy) return
      if (selected) {
        if (sameSource(selected, src)) {
          // Tapping the picked-up card again sends it to its best spot, except in
          // Insignia only, where finding the spot is the test: it just goes down.
          if (labelMode === 'insignia') {
            select(null)
            setMessage({ text: 'Put down. In Insignia only, tap where the card goes.', tone: 'info' })
            return
          }
          return autoMove(src)
        }
        const to = targetFor(src)
        if (to && !(selected.pile === 'tableau' && to.pile === 'tableau' && selected.col === to.col)) return tryMove(selected, to)
      }
      if (pickedUp(state, src).length === 0) {
        setMessage({ text: 'That card is face down. Move the cards on top of it to turn it over.', tone: 'info' })
        return
      }
      select(src)
    },
    [won, busy, selected, state, labelMode, autoMove, tryMove, select, pickedUp],
  )

  /**
   * Put a picked-up card back without moving it: a tap on the bare table, or
   * Escape. A change of mind, never a mistake, so it records nothing.
   */
  const putDown = useCallback(() => {
    if (!selected) return
    setSelected(null)
    setHighlight({})
    setMessage({ text: 'Put down. Tap a card to pick it up.', tone: 'info' })
  }, [selected])

  const tapTarget = useCallback(
    (to: Target) => {
      if (won || busy) return
      if (!selected) {
        setMessage({
          text:
            to.pile === 'tableau'
              ? setup.rules.emptyColumn === 'any'
                ? 'An empty column takes any card, or a run of cards.'
                : setup.play === 'tri'
                  ? `An empty column takes a ${MODULES[currentNation()].words.top}: ${joinWords(rankExamples(currentNation()).kings, 'or')}.`
                  : setup.play === 'cards'
                    ? 'An empty column takes a King.'
                    : `An empty column takes a ${MODULES[currentNation()].words.top}, the King.`
              : setup.play === 'tri'
                ? 'Each service pile is built up from that service’s most junior rank in the deck.'
                : setup.play === 'cards'
                  ? 'Each suit pile is built up from its Ace to its King.'
                  : 'Each suit pile is built up from the most junior rank in the deck, in that suit.',
          tone: 'info',
        })
        return
      }
      tryMove(selected, to)
    },
    [won, busy, selected, tryMove, setup],
  )

  const tapStock = useCallback(() => {
    if (won || busy) return
    const next = draw(state)
    if (!next) {
      const passes = setup.rules.redeals
      setMessage({
        text: state.waste.length && passes !== null ? `No passes left: this game allows ${passes + 1} through the stock.` : 'The stock and waste are both empty.',
        tone: 'info',
      })
      return
    }
    apply(next, [{ t: 'd' }], state.stock.length === 0 ? { text: 'Turned the waste over. Back through the stock.', tone: 'info' } : undefined)
  }, [won, busy, state, apply, draw, setup])

  const undo = useCallback(() => {
    if (!history.length || won || busy) return
    const past = history[history.length - 1]
    setState(past.state)
    setLog((l) => l.slice(0, past.logLength))
    setHistory((h) => h.slice(0, -1))
    setSelected(null)
    setHighlight({})
    setMessage({ text: 'Undone.', tone: 'info' })
  }, [history, won, busy])

  const present = useCallback((h: Hint) => {
    setSelected(null)
    if (h.kind === 'move') setHighlight({ from: h.from, to: [h.to] })
    else setHighlight({})
    setMessage({ text: h.why, tone: h.kind === 'none' ? 'warn' : 'info' })
  }, [])

  /** A step of a winning line, in words: the engine's own words where it has them. */
  const explain = useCallback(
    (s: GameState, a: Action): Hint | null => {
      if (a.t === 'd') {
        if (!draw(s)) return null
        return { kind: 'draw', why: s.stock.length ? 'Turn over a card from the stock.' : 'Turn the waste over and go through the stock again.' }
      }
      if (a.t !== 'm' || !canMove(s, a.from, a.to).ok) return null
      const known = productiveMoves(s).find((m) => JSON.stringify([m.from, m.to]) === JSON.stringify([a.from, a.to]))
      if (known) return { kind: 'move', from: a.from, to: a.to, why: known.why }
      const name = engine.label(engine.card(pickedUp(s, a.from)[0]))
      let why = `Put the ${name} on its pile.`
      if (a.to.pile === 'tableau') {
        const pile = s.tableau[a.to.col]
        why = pile.length ? `Move the ${name} onto the ${engine.label(engine.card(pile[pile.length - 1].id))}: it keeps a winning line open.` : `Move the ${name} to the empty column: it keeps a winning line open.`
      }
      return { kind: 'move', from: a.from, to: a.to, why }
    },
    [canMove, draw, engine, pickedUp, productiveMoves],
  )

  // A hint is the next step of a line the solver has proved wins. The line is
  // kept, so a player who follows it gets the next step at once; anything else
  // asks the solver again from where the game now is.
  const showHint = useCallback(() => {
    if (busy) return
    setHints((n) => n + 1)
    const k = exactKey(state)
    const p = plan.current
    const i = p ? p.keys.indexOf(k) : -1
    const step = p && i >= 0 ? explain(state, p.path[i]) : null
    if (step) return present(step)
    setSelected(null)
    setHighlight({})
    setMessage({ text: 'Looking for a winning line…', tone: 'info' })
    const asked = state
    solveFrom(setup, state, currentNation()).then((r) => {
      if (stateRef.current !== asked) return
      if (r.outcome === 'won' && r.path.length) {
        const keys: string[] = []
        let s: GameState | null = asked
        for (const a of r.path) {
          if (!s) break
          keys.push(exactKey(s))
          s = a.t === 'd' ? draw(s) : a.t === 'm' ? move(s, a.from, a.to) : null
        }
        plan.current = { keys, path: r.path }
        const first = explain(asked, r.path[0])
        if (first) return present(first)
      }
      if (r.outcome === 'lost') {
        return present({ kind: 'none', why: 'The solver could not find a winning line from here. Undo a few moves, or deal again.' })
      }
      // The search ran out of time: fall back to the plain hint.
      present(findHint(asked))
    })
  }, [state, busy, setup, explain, present, findHint, draw, move])

  const deal = useCallback(
    (s: GameSetup, seed: number, cols: number, id: string | null, msg: Message, rated: Difficulty | null) => {
      // The level sets the card labels. Marking them as already seen keeps the
      // label-change effect from treating the deal as a mid-game switch.
      firstMode.current = s.labelMode
      if (s.labelMode !== labelMode) setLabelMode(s.labelMode)
      setGameSetup(s)
      setState(gameEngine(s.play, s.rules, currentNation()).newGame(seed, cols))
      setDifficulty(rated)
      plan.current = null
      setSeconds(0)
      setLog([])
      setRunId(id)
      setHints(0)
      setMistakes(0)
      setAssist(s.labelMode)
      setHistory([])
      setSelected(null)
      setHighlight({})
      setWonAt(null)
      setSubmission({ status: 'none' })
      setMessage(msg)
    },
    [labelMode],
  )

  /** Deal a new game: with a setup from the new game screen (remembered for next time), or the last one again. */
  const startNew = useCallback(
    (chosen?: GameSetup) => {
      if (dealingRef.current) return
      // Playing cards repeats itself but is never remembered as the setup: the
      // new game screen and the leaderboard keep the player's last rank game.
      const s = chosen ?? (setup.play === 'cards' ? setup : nextSetup)
      if (chosen && chosen.play !== 'cards') setSetup(chosen)
      if (!won && state.moves > 0) {
        recordGame({ ...recordSetup(setup), ...(difficulty ? { difficulty } : {}), seed: state.seed, columns: state.tableau.length, labelMode, won: false, moves: state.moves, seconds, mistakes, hints, endedAt: new Date().toISOString() })
      }
      const cols = s.columns
      dealingRef.current = true
      setDealing(true)
      // Practice deals are picked on the device: one the solver proves winnable.
      const practice = (lead: string, tone: Tone = 'info') =>
        dealWinnable(s, currentNation()).then((pick) => deal(s, pick.seed, cols, null, { text: `${lead} ${dealNote(pick)} ${WELCOME.text}`, tone }, pick.difficulty))
      let dealt: Promise<void>
      if (!rankedRef.current || !isRankable(s, currentNation())) {
        setMessage({ text: 'Dealing…', tone: 'info' })
        dealt = practice(rankedRef.current ? `${levelLabelOf(s, currentNation())}: practice, not ranked (${practiceWhy(s)}).` : `${levelLabelOf(s, currentNation())}.`)
      } else {
        setMessage({ text: 'Dealing a ranked game…', tone: 'info' })
        dealt = api
          .issueRun(cols, s.play)
          .then((run) => deal(s, run.seed, run.columns, run.id, { text: `${dealNote({ outcome: run.difficulty ? 'won' : 'unknown', difficulty: run.difficulty })} ${RANKED_WELCOME.text}`, tone: 'info' }, run.difficulty))
          .catch((e: unknown) => practice(`${e instanceof ApiError ? e.message : 'The server did not answer.'} This game is practice and will not go on the leaderboard.`, 'warn'))
      }
      dealt
        .finally(() => {
          dealingRef.current = false
          setDealing(false)
        })
    },
    [nextSetup, setup, won, state, labelMode, seconds, mistakes, hints, deal],
  )

  const finishable = canAutoFinish(state)
  // Finish plays the cards home one at a time, so each one is seen sliding to its pile.
  const finish = useCallback(() => {
    if (!won) setFinishing(true)
  }, [won])
  useEffect(() => {
    if (!finishing) return
    if (won) {
      setFinishing(false)
      return
    }
    const t = window.setTimeout(() => {
      const m = autoFinishMove(state)
      const next = m && move(state, m.from, m.to)
      if (!m || !next) {
        setFinishing(false)
        return
      }
      apply(next, [{ t: 'm', from: m.from, to: m.to }], { text: ' ', tone: 'info' })
    }, FINISH_STEP_MS)
    return () => window.clearTimeout(t)
  }, [finishing, won, state, apply, autoFinishMove, move])

  return {
    state,
    setup,
    engine,
    seconds,
    selected,
    highlight,
    message,
    won,
    wonAt,
    runId,
    dealing,
    difficulty,
    submission,
    mistakes,
    hints,
    canUndo: history.length > 0 && !won && !busy,
    finishable: finishable && !finishing,
    finishing,
    tapCard,
    tapTarget,
    tapStock,
    putDown,
    autoMove,
    undo,
    showHint,
    startNew,
    finish,
    dismissWin: () => setWonAt(null),
  }
}
