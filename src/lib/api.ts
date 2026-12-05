// Every call the app makes to its Worker. Same origin, so the session cookie
// rides along; nothing here is needed to play, only to compete.

import type {
  AnswerResult,
  BoardSort,
  CertificateIssued,
  Health,
  Leaderboard,
  Level,
  Me,
  Profile,
  QuestionView,
  RunIssued,
  RunResult,
  RunSubmit,
  TestStarted,
} from '../../shared/api'
import type { LabelMode, Play } from '../../shared/schema'
import { currentNation } from './nation'

export class ApiError extends Error {
  /** 0 means the request never reached the server (offline). */
  status: number
  code: string | undefined
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.status = status
    this.code = code
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'content-type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection.')
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string; code?: string }
  if (!res.ok) throw new ApiError(res.status, data.error ?? data.message ?? `The server answered ${res.status}.`, data.code)
  return data as T
}

export const api = {
  health: () => call<Health>('GET', '/api/health'),
  me: () => call<Me | null>('GET', `/api/me?nation=${currentNation()}`),
  saveProfile: (p: Profile) => call<{ ok: true }>('PUT', '/api/profile', p),

  /** Starts Google sign-in: the browser leaves for Google and comes back to callbackURL. */
  googleSignIn: async () => {
    const r = await call<{ url: string }>('POST', '/api/auth/sign-in/social', {
      provider: 'google',
      callbackURL: '/?signed-in=1',
      errorCallbackURL: '/?signed-in=failed',
    })
    window.location.assign(r.url)
  },
  /** Local development and browser tests only (the server refuses it when deployed). */
  passwordSignUp: (name: string, email: string, password: string) => call('POST', '/api/auth/sign-up/email', { name, email, password }),
  passwordSignIn: (email: string, password: string) => call('POST', '/api/auth/sign-in/email', { email, password }),
  signOut: () => call('POST', '/api/auth/sign-out', {}),
  deleteAccount: () => call('POST', '/api/auth/delete-user', {}),

  issueRun: (columns: number, play: Play) => call<RunIssued>('POST', '/api/runs', { columns, play, nation: currentNation() }),
  submitRun: (id: string, s: RunSubmit) => call<RunResult>('POST', `/api/runs/${encodeURIComponent(id)}`, s),
  leaderboard: (b: { play: Play; columns: number; country: string | null; mode: LabelMode | null; clean: boolean; sort: BoardSort }) => {
    const q = new URLSearchParams({ nation: currentNation(), play: b.play, columns: String(b.columns) })
    if (b.country) q.set('country', b.country)
    if (b.mode) q.set('mode', b.mode)
    if (b.clean) q.set('clean', '1')
    if (b.sort !== 'time') q.set('sort', b.sort)
    return call<Leaderboard>('GET', `/api/leaderboard?${q}`)
  },

  startTest: (level: Level) => call<TestStarted>('POST', '/api/tests', { level, nation: currentNation() }),
  nextQuestion: (id: string) => call<QuestionView>('POST', `/api/tests/${encodeURIComponent(id)}/next`),
  answer: (id: string, index: number, choice: string | null) => call<AnswerResult>('POST', `/api/tests/${encodeURIComponent(id)}/answer`, { index, choice }),
  certificate: (id: string, name: string) => call<CertificateIssued>('POST', `/api/tests/${encodeURIComponent(id)}/certificate`, { name }),
}

export function clock(ms: number): string {
  const total = Math.floor(ms / 1000)
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}
