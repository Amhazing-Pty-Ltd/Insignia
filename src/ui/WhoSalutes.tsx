// Who salutes? Two cards from the nation's deck meet: tap the one who salutes
// first, or Neither. Practice shows the lesson after every pair; a drill is
// against the clock, with five seconds added for each wrong answer. A wrong
// salute to a rank that is not saluted gets its answer back ("Don't salute me!
// I work for a living!"). The rules are in src/salute/salute.ts.

import { Anchor, Button, Group, SegmentedControl, Stack, Table, Text, Title } from '@mantine/core'
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react'
import { LABEL_MODES, NATIONS, type LabelMode, type Nation } from '../../shared/schema'
import { flag } from '../../shared/people'
import type { CardDef } from '../data/deck'
import { SERVICE_INFO } from '../data/ranks'
import { randomSeed } from '../game/rng'
import { currentNation, goToNation } from '../lib/nation'
import { recordSalute, useSaluteBests, useSettings } from '../lib/progress'
import { answered, drillScore, lesson, makeRound, offersSalute, PENALTY_MS, reaction, ROUND_SIZE, titleOf, type Answer, type SalutePair, type Side } from '../salute/salute'
import { CardFace } from './Card'

/** The hash that opens this window, so a change of country comes back to it. */
export const SALUTE_HASH = '#who-salutes'

interface Given {
  choice: Answer
  correct: boolean
  /** Time from the pair appearing to the answer. */
  ms: number
}

type Phase =
  | { kind: 'intro' }
  | { kind: 'play'; drill: boolean; round: SalutePair[]; index: number; shownAt: number; answers: Given[]; showing: boolean }
  | { kind: 'done'; drill: boolean; round: SalutePair[]; answers: Given[]; best: boolean }

/** How long a drill shows a right answer, and a wrong one, before the next pair. Not counted in its time. */
const FLASH_RIGHT_MS = 350
const FLASH_WRONG_MS = 1300

/** 41.2 s, or 1:05.3 */
export function drillClock(ms: number): string {
  const tenths = Math.round(ms / 100)
  const s = Math.floor(tenths / 10)
  const t = tenths % 10
  return s < 60 ? `${s}.${t} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}.${t}`
}

/** The keys that answer a pair. */
const KEY_ANSWERS: Record<string, Answer> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'neither', ArrowDown: 'neither', ' ': 'neither' }

const MODE_LABEL = Object.fromEntries(LABEL_MODES.map((m) => [m.value, m.label])) as Record<LabelMode, string>

function Seat({ side, card, mode, state, bubble, onPick, locked }: { side: Side; card: CardDef; mode: LabelMode; state?: 'right' | 'wrong'; bubble: string | null; onPick: () => void; locked: boolean }): ReactElement {
  return (
    <div className="salute-seat" data-side={side}>
      <button
        type="button"
        className="salute-card"
        data-side={side}
        data-card={card.id}
        data-state={state}
        aria-label={`${card.rank.name}, ${SERVICE_INFO[card.service].short}: salutes first`}
        aria-disabled={locked || undefined}
        onClick={locked ? undefined : onPick}
      >
        {/* A card on its own has room for the board upright, as it is worn: the sideways board is for a crowded table. */}
        <CardFace card={card} mode={mode} compact={false} orientation="vertical" />
      </button>
      {bubble && (
        <span className="salute-bubble" aria-hidden>
          {bubble}
        </span>
      )}
    </div>
  )
}

function Intro({ mode, setMode, onStart }: { mode: LabelMode; setMode: (m: LabelMode) => void; onStart: (drill: boolean) => void }): ReactElement {
  const nation = currentNation()
  const bests = useSaluteBests()
  const offered = NATIONS.filter((n) => offersSalute(n.value))
  return (
    <Stack gap="md">
      <Text>
        Two people meet. Tap the one who salutes first, or <strong>Neither</strong>. Only commissioned officers are saluted, the junior salutes
        first, and equal ranks do not salute each other first, whatever their service.
      </Text>
      {offered.length > 1 && (
        <div>
          <Title order={4} mb={6}>
            Country
          </Title>
          <SegmentedControl
            fullWidth
            aria-label="Country"
            value={nation}
            onChange={(v) => goToNation(v as Nation, SALUTE_HASH)}
            data={offered.map((n) => ({ value: n.value, label: `${flag(n.flag)} ${n.label}` }))}
          />
        </div>
      )}
      <div>
        <Title order={4} mb={6}>
          Card labels
        </Title>
        <SegmentedControl fullWidth aria-label="Card labels" value={mode} onChange={(v) => setMode(v as LabelMode)} data={LABEL_MODES.map((m) => ({ value: m.value, label: m.label }))} />
        <Text size="sm" c="dimmed" mt={6}>
          {LABEL_MODES.find((m) => m.value === mode)!.help.replace(' Legal moves light up.', '')}
        </Text>
      </div>
      <Group grow align="stretch" className="salute-starts">
        <Button variant="default" size="md" onClick={() => onStart(false)}>
          Practice
        </Button>
        <Button size="md" onClick={() => onStart(true)}>
          Drill
        </Button>
      </Group>
      <Text size="sm" c="dimmed">
        Practice explains every answer. A drill is {ROUND_SIZE} pairs against the clock, with {PENALTY_MS / 1000} seconds added for each wrong one.
      </Text>
      {Object.keys(bests).length > 0 && (
        <div>
          <Title order={4} mb={6}>
            Your best drills
          </Title>
          <Table className="salute-bests" withRowBorders={false}>
            <Table.Tbody>
              {LABEL_MODES.filter((m) => bests[m.value]).map((m) => {
                const b = bests[m.value]!
                return (
                  <Table.Tr key={m.value}>
                    <Table.Td>{m.label}</Table.Td>
                    <Table.Td className="board-num">{drillClock(b.score)}</Table.Td>
                    <Table.Td c="dimmed">
                      {b.correct} of {b.total} right
                    </Table.Td>
                  </Table.Tr>
                )
              })}
            </Table.Tbody>
          </Table>
        </div>
      )}
    </Stack>
  )
}

export function WhoSalutes({ onGuide }: { onGuide: () => void }): ReactElement {
  const nation = currentNation()
  const settings = useSettings()
  const [mode, setMode] = useState<LabelMode>(settings.labelMode)
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' })
  const [now, setNow] = useState(() => performance.now())
  const nextButton = useRef<HTMLButtonElement>(null)
  const timer = useRef<number | null>(null)

  useEffect(() => () => void (timer.current !== null && window.clearTimeout(timer.current)), [])

  // The bests as they stood when the round began, to tell a new best.
  const bests = useSaluteBests()
  const bestsBefore = useRef(bests)
  if (phase.kind !== 'play') bestsBefore.current = bests

  // The latest phase, for the drill's timer, which fires after the render that set it.
  const latest = useRef(phase)
  latest.current = phase

  const start = (drill: boolean) => {
    setPhase({ kind: 'play', drill, round: makeRound(randomSeed(), nation), index: 0, shownAt: performance.now(), answers: [], showing: false })
  }

  const finish = useCallback(
    (drill: boolean, round: SalutePair[], answers: Given[]) => {
      const correct = answers.filter((a) => a.correct).length
      const ms = Math.round(answers.reduce((s, a) => s + a.ms, 0))
      const score = drill ? drillScore(ms, answers.length - correct) : 0
      const before = bestsBefore.current[mode]
      recordSalute({ nation, drill, labelMode: mode, correct, total: round.length, ms, score, endedAt: new Date().toISOString() })
      setPhase({ kind: 'done', drill, round, answers, best: drill && (!before || score < before.score) })
    },
    [mode, nation],
  )

  const advance = useCallback(() => {
    const p = latest.current
    if (p.kind !== 'play' || !p.showing) return
    if (p.index + 1 >= p.round.length) finish(p.drill, p.round, p.answers)
    else setPhase({ ...p, index: p.index + 1, shownAt: performance.now(), showing: false })
  }, [finish])

  const answer = useCallback(
    (choice: Answer) => {
      const p = latest.current
      if (p.kind !== 'play' || p.showing) return
      const pair = p.round[p.index]
      const given: Given = { choice, correct: choice === pair.answer, ms: performance.now() - p.shownAt }
      setPhase({ ...p, answers: [...p.answers, given], showing: true })
      if (p.drill) timer.current = window.setTimeout(advance, given.correct ? FLASH_RIGHT_MS : FLASH_WRONG_MS)
    },
    [advance],
  )

  // Practice: the Next button takes the focus, so Enter or Space moves on.
  useEffect(() => {
    if (phase.kind === 'play' && phase.showing && !phase.drill) nextButton.current?.focus()
  }, [phase])

  // Keys (Harry, 20261206): the left and right arrows are the left and right
  // cards; the up and down arrows and Space are Neither. Once a pair is
  // answered the keys are left alone, so Space or Enter presses Next pair.
  useEffect(() => {
    if (phase.kind !== 'play') return
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
      const choice = KEY_ANSWERS[e.key]
      if (!choice) return
      const p = latest.current
      if (p.kind !== 'play' || p.showing) return
      // Space would also press whichever card has the focus.
      e.preventDefault()
      answer(choice)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase.kind, answer])

  // A drill's clock.
  const ticking = phase.kind === 'play' && phase.drill
  useEffect(() => {
    if (!ticking) return
    const id = window.setInterval(() => setNow(performance.now()), 100)
    return () => window.clearInterval(id)
  }, [ticking])

  if (!offersSalute(nation)) return <Text>Who salutes? is not ready for this country yet.</Text>

  if (phase.kind === 'intro') return <Intro mode={mode} setMode={setMode} onStart={start} />

  if (phase.kind === 'done') {
    const { drill, round, answers, best } = phase
    const correct = answers.filter((a) => a.correct).length
    const ms = answers.reduce((s, a) => s + a.ms, 0)
    const mistakes = answers.length - correct
    const misses = round.map((pair, i) => ({ pair, given: answers[i], i })).filter((m) => !m.given.correct)
    return (
      <Stack gap="md" className="salute">
        <div role="status" className="salute-result">
          <Title order={3}>
            {correct} of {round.length} right
          </Title>
          {drill ? (
            <Text>
              {drillClock(ms)}
              {mistakes > 0 ? ` plus ${mistakes} × ${PENALTY_MS / 1000} s` : ''}: <strong>{drillClock(drillScore(ms, mistakes))}</strong> with {MODE_LABEL[mode]} labels.
              {best ? ' Your best yet.' : ''}
            </Text>
          ) : (
            <Text>{correct === round.length ? 'Every one right. Try a drill against the clock.' : 'The ones you missed are below.'}</Text>
          )}
        </div>
        {misses.length > 0 && (
          <div>
            <Title order={4} mb={6}>
              To go over
            </Title>
            <ol className="salute-review">
              {misses.map(({ pair, given, i }) => {
                const said = reaction(pair, given.choice, nation)
                const speaker = said && (said.side === 'left' ? pair.left : pair.right)
                return (
                  <li key={i}>
                    <Text size="sm">
                      {answered(pair, given.choice)}{' '}
                      {said && speaker && (
                        <span className="salute-quote">
                          {titleOf(speaker)}: <q>{said.line}</q>
                        </span>
                      )}{' '}
                      {lesson(pair, nation)}
                    </Text>
                  </li>
                )
              })}
            </ol>
          </div>
        )}
        <Group justify="space-between">
          <Anchor component="button" type="button" onClick={onGuide}>
            Rank guide
          </Anchor>
          <Group gap="xs">
            <Button variant="default" onClick={() => setPhase({ kind: 'intro' })}>
              Back
            </Button>
            <Button onClick={() => start(drill)}>{drill ? 'Drill again' : 'Practice again'}</Button>
          </Group>
        </Group>
      </Stack>
    )
  }

  const pair = phase.round[phase.index]
  const given = phase.showing ? phase.answers[phase.answers.length - 1] : null
  const said = given ? reaction(pair, given.choice, nation) : null
  const stateOf = (side: Answer): 'right' | 'wrong' | undefined => (!given ? undefined : side === pair.answer ? 'right' : side === given.choice ? 'wrong' : undefined)
  const right = phase.answers.filter((a) => a.correct).length
  const elapsed = phase.answers.reduce((s, a) => s + a.ms, 0) + (phase.showing ? 0 : Math.max(0, now - phase.shownAt))
  const speaker = said ? (said.side === 'left' ? pair.left : pair.right) : null

  return (
    <Stack gap="sm" className="salute">
      <Group justify="space-between">
        <Text fw={600}>
          Pair {phase.index + 1} of {phase.round.length}
        </Text>
        <Text size="sm" c="dimmed" className="salute-tally">
          {phase.drill ? drillClock(elapsed) : `${right} of ${phase.answers.length} right`}
        </Text>
      </Group>
      {/* Hidden, not removed, once answered: the speech bubble may sit over it, and the pair must not jump. */}
      <Text ta="center" fw={600} className="salute-ask" style={{ visibility: given ? 'hidden' : undefined }}>
        Who salutes first?
      </Text>
      <div className="salute-pair" role="group" aria-label="Who salutes first?">
        <Seat side="left" card={pair.left} mode={mode} state={stateOf('left')} bubble={said?.side === 'left' ? said.line : null} onPick={() => answer('left')} locked={!!given} />
        <Button
          className="salute-neither"
          size="md"
          variant={stateOf('neither') === 'right' ? 'filled' : stateOf('neither') === 'wrong' ? 'light' : 'default'}
          color={stateOf('neither') === 'right' ? 'green' : stateOf('neither') === 'wrong' ? 'red' : 'gray'}
          data-state={stateOf('neither')}
          aria-label="Neither salutes"
          aria-disabled={given ? true : undefined}
          onClick={given ? undefined : () => answer('neither')}
        >
          Neither
        </Button>
        <Seat side="right" card={pair.right} mode={mode} state={stateOf('right')} bubble={said?.side === 'right' ? said.line : null} onPick={() => answer('right')} locked={!!given} />
      </div>
      <Text size="xs" c="dimmed" ta="center" className="salute-keys">
        Keys: ← left card · → right card · ↑ ↓ or Space neither
      </Text>
      {/* The verdict and Next share a row, so a landscape phone shows the pair, the answer and the lesson without scrolling. */}
      <Group justify="space-between" align="center" wrap="nowrap" gap="sm" className="salute-verdict">
        <div role="status" className="salute-feedback">
          {given && (
            <>
              <Text fw={700} c={given.correct ? 'green' : 'red'}>
                {given.correct ? 'Correct.' : phase.drill ? `Not quite: ${PENALTY_MS / 1000} seconds added.` : 'Not quite.'}
              </Text>
              {said && speaker && (
                <Text size="sm" className="sr-only">
                  The {speaker.rank.name} says: {said.line}
                </Text>
              )}
              {!phase.drill && <Text size="sm">{lesson(pair, nation)}</Text>}
            </>
          )}
        </div>
        {given && !phase.drill && (
          <Button ref={nextButton} onClick={advance} className="salute-next">
            {phase.index + 1 >= phase.round.length ? 'See how you went' : 'Next pair'}
          </Button>
        )}
      </Group>
    </Stack>
  )
}
