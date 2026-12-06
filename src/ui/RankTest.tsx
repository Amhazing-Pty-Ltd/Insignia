// The rank equivalency test: one timed question at a time, marked by the
// server, with the lesson after each answer and a certificate for a pass.

import { Alert, Anchor, Button, CopyButton, Group, Progress, Stack, Text, TextInput, Title } from '@mantine/core'
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react'
import type { AnswerResult, CertificateIssued, LevelInfo, QuestionView } from '../../shared/api'
import { cleanCertificateName } from '../../shared/people'
import { SERVICE_INFO } from '../data/ranks'
import { Board } from '../insignia/Insignia'
import { useAccount } from '../lib/account'
import { api, ApiError } from '../lib/api'
import { levelInfo } from '../quiz/quiz'
import { currentNation } from '../lib/nation'

type Phase =
  | { kind: 'intro' }
  | { kind: 'question'; q: QuestionView; shownAt: number }
  | { kind: 'feedback'; q: QuestionView; result: AnswerResult; chosen: string | null }

interface Running {
  id: string
  info: LevelInfo
  score: number
}

function Countdown({ seconds, shownAt, onTimeUp }: { seconds: number; shownAt: number; onTimeUp: () => void }): ReactElement {
  const [now, setNow] = useState(() => Date.now())
  const fired = useRef(false)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 200)
    return () => window.clearInterval(id)
  }, [])
  const left = Math.max(0, seconds * 1000 - (now - shownAt))
  useEffect(() => {
    if (left === 0 && !fired.current) {
      fired.current = true
      onTimeUp()
    }
  }, [left, onTimeUp])
  const s = Math.ceil(left / 1000)
  return (
    <div className="test-clock">
      <Progress value={(left / (seconds * 1000)) * 100} color={s <= 5 ? 'red' : 'yellow'} size="sm" transitionDuration={200} aria-hidden />
      <Text size="xs" c="dimmed" ta="right" aria-live="off">
        {s} s
      </Text>
    </div>
  )
}

function Certificate({ testId, defaultName }: { testId: string; defaultName: string }): ReactElement {
  const account = useAccount()
  const [name, setName] = useState(defaultName)
  const [issued, setIssued] = useState<CertificateIssued | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const valid = cleanCertificateName(name) !== null

  const issue = async () => {
    setBusy(true)
    setError(null)
    try {
      setIssued(await api.certificate(testId, name))
      void account.refresh()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (issued) {
    return (
      <Alert color="green" variant="light" title="Your certificate is ready">
        <Text size="sm" mb="xs">
          Anyone with this link can see it. Print it from the page, or share the link.
        </Text>
        <Group gap="xs">
          <Button component="a" href={issued.url} target="_blank" rel="noopener" size="sm">
            Open certificate
          </Button>
          <CopyButton value={issued.url}>
            {({ copied, copy }) => (
              <>
                <Button variant="default" size="sm" onClick={copy}>
                  Copy link
                </Button>
                <span role="status" className="copy-tip">
                  {copied ? 'Copied' : ''}
                </span>
              </>
            )}
          </CopyButton>
        </Group>
      </Alert>
    )
  }
  return (
    <Stack gap="xs">
      <TextInput
        label="Name on the certificate"
        description="Printed as you type it. Your email is never shown."
        value={name}
        onChange={(e) => setName(e.currentTarget.value)}
        error={name && !valid ? 'Use 2 to 60 letters and spaces, and no links.' : undefined}
        maxLength={60}
      />
      {error && (
        <Text c="red" size="sm">
          {error}
        </Text>
      )}
      <Group justify="flex-end">
        <Button onClick={issue} loading={busy} disabled={!valid}>
          Issue certificate
        </Button>
      </Group>
    </Stack>
  )
}

export function RankTestPanel({ onAccount, onGuide }: { onAccount: () => void; onGuide: () => void }): ReactElement {
  const account = useAccount()
  const [phase, setPhase] = useState<Phase>({ kind: 'intro' })
  const [run, setRun] = useState<Running | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fail = (e: unknown) => setError(e instanceof ApiError ? e.message : 'Something went wrong. Try again.')

  const start = async (level: 'deck' | 'all') => {
    setBusy(true)
    setError(null)
    try {
      const t = await api.startTest(level)
      setRun({ id: t.id, info: t.info, score: 0 })
      setPhase({ kind: 'question', q: t.question, shownAt: Date.now() })
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  const answer = useCallback(
    async (choice: string | null) => {
      if (!run || phase.kind !== 'question') return
      setBusy(true)
      setError(null)
      try {
        const result = await api.answer(run.id, phase.q.index, choice)
        setRun((r) => (r ? { ...r, score: r.score + (result.correct ? 1 : 0) } : r))
        setPhase({ kind: 'feedback', q: phase.q, result, chosen: choice })
      } catch (e) {
        fail(e)
      } finally {
        setBusy(false)
      }
    },
    [run, phase],
  )

  const next = async () => {
    if (!run) return
    setBusy(true)
    setError(null)
    try {
      const q = await api.nextQuestion(run.id)
      setPhase({ kind: 'question', q, shownAt: Date.now() })
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  const reset = () => {
    setRun(null)
    setPhase({ kind: 'intro' })
    setError(null)
  }

  if (!account.me) {
    return (
      <Stack>
        <Text>
          Two tests, 20 questions each, timed and marked by the server. Score {levelInfo('deck', currentNation()).pass} or more to earn a certificate of rank
          equivalency you can print and share.
        </Text>
        <Button onClick={onAccount} disabled={account.health?.accounts === false}>
          Sign in to take the test
        </Button>
        {account.health?.accounts === false && (
          <Text size="sm" c="dimmed">
            Accounts are not switched on for this server yet.
          </Text>
        )}
      </Stack>
    )
  }

  if (phase.kind === 'intro' || !run) {
    return (
      <Stack>
        <Text size="sm">
          Each question allows {levelInfo('deck', currentNation()).seconds} seconds, timed by the server. You see the right answer and why after each one. Score{' '}
          {levelInfo('deck', currentNation()).pass} of {levelInfo('deck', currentNation()).questions} for a certificate. Study first in the{' '}
          <Anchor component="button" type="button" onClick={onGuide}>
            rank guide
          </Anchor>
          .
        </Text>
        {(['deck', 'all'] as const).map((level) => (
          <div key={level} className="test-level">
            <Title order={4}>{levelInfo(level, currentNation()).title}</Title>
            <Text size="sm" mb="xs">
              {levelInfo(level, currentNation()).summary}
            </Text>
            <Button onClick={() => start(level)} loading={busy} aria-label={`Start: ${levelInfo(level, currentNation()).title}`}>
              Start
            </Button>
          </div>
        ))}
        {error && <Text c="red">{error}</Text>}
      </Stack>
    )
  }

  const q = phase.q
  const fb = phase.kind === 'feedback' ? phase : null
  const result = fb?.result.result

  return (
    <Stack gap="sm" className="test">
      <Group justify="space-between">
        <Text fw={600}>
          Question {q.index + 1} of {q.total}
        </Text>
        <Text size="sm" c="dimmed">
          Score {run.score}
        </Text>
      </Group>
      {phase.kind === 'question' && <Countdown key={q.index} seconds={q.seconds} shownAt={phase.shownAt} onTimeUp={() => void answer(null)} />}
      <div className="test-card">
        <div className="test-board-wrap" style={{ borderColor: SERVICE_INFO[q.service].colour }}>
          <Board service={q.service} spec={q.spec} variant="full" className="test-board" title="The rank badge for this question" />
        </div>
        <div className="test-ask">
          <Text size="xs" tt="uppercase" fw={700} c="dimmed">
            {SERVICE_INFO[q.service].name}
          </Text>
          {q.name && (
            <Text fw={700} size="lg">
              {q.name}
            </Text>
          )}
          <Text>{q.prompt}</Text>
        </div>
      </div>
      <div className="test-options" role="group" aria-label="Answers">
        {q.options.map((o) => {
          const isAnswer = fb && o.id === fb.result.answer
          const isWrongPick = fb && o.id === fb.chosen && !fb.result.correct
          return (
            <Button
              key={o.id}
              variant={isAnswer ? 'filled' : isWrongPick ? 'light' : 'default'}
              color={isAnswer ? 'green' : isWrongPick ? 'red' : 'gray'}
              // Locked rather than disabled after an answer: Mantine paints a disabled button grey,
              // which hid the green right answer and the red wrong pick.
              onClick={fb ? undefined : () => void answer(o.id)}
              disabled={!fb && busy}
              aria-disabled={fb ? true : undefined}
              fullWidth
              className="test-option"
              data-locked={fb ? true : undefined}
              data-state={isAnswer ? 'answer' : isWrongPick ? 'wrong' : undefined}
            >
              {o.label}
            </Button>
          )
        })}
      </div>
      {fb && (
        <div role="status">
          <Text fw={700} c={fb.result.correct ? 'green' : 'red'}>
            {fb.result.correct ? 'Correct.' : fb.result.late ? 'Out of time.' : 'Not quite.'}
          </Text>
          <Text size="sm">{fb.result.explanation}</Text>
        </div>
      )}
      {error && <Text c="red">{error}</Text>}
      {fb && !fb.result.done && (
        <Group justify="flex-end">
          <Button onClick={next} loading={busy}>
            Next question
          </Button>
        </Group>
      )}
      {result && (
        <Alert color={result.passed ? 'green' : 'yellow'} variant="light" title={result.passed ? 'Passed' : 'Not this time'}>
          <Text mb="sm">
            You scored {result.score} out of {result.total}.{' '}
            {result.passed ? 'Well done.' : `The pass mark is ${result.pass}. The rank guide covers every rank; try again when you are ready.`}
          </Text>
          {result.passed && <Certificate testId={run.id} defaultName={account.me.user.name} />}
          <Group justify="flex-end" mt="sm">
            <Button variant="default" onClick={reset}>
              {result.passed ? 'Back to the tests' : 'Try again'}
            </Button>
          </Group>
        </Alert>
      )}
    </Stack>
  )
}
