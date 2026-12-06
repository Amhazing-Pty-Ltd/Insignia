// The public certificate page: /certificate/<token>.
//
// Server-rendered HTML so it prints cleanly and needs no app code. The token is
// the credential (128 random bits); an unknown token gets the same plain 404 as
// any missing page. The page carries only what the holder chose to print (the
// name), the level, the score and the date: no email, no ids. It is noindex.
//
// No Defence crest, Coat of Arms or service badge: this is Amhazing's training
// aid recording a test score, and says so.

import { SERVICE_INFO } from '../src/data/ranks'
import { levelInfo, type Level } from '../src/quiz/quiz'
import { isNation, servicesOf, type Nation } from '../shared/nations'

export interface CertificateRow {
  token: string
  level: Level
  name: string
  score: number
  total: number
  issued_at: number
  /** Certificates from before nations have none: Australia's. */
  nation?: string
}

/** How each nation's certificate writes its date: its own language tag and time zone. */
const LOCALE: Record<Nation, { lang: string; zone: string }> = {
  au: { lang: 'en-AU', zone: 'Australia/Sydney' },
  uk: { lang: 'en-GB', zone: 'Europe/London' },
}

/** Who the certificate says has not produced or endorsed it. */
const AUTHORITIES: Record<Nation, string> = {
  au: 'the Department of Defence or the Australian Defence Force',
  uk: 'the Ministry of Defence or the British Armed Forces',
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

export const CERTIFICATE_HEADERS = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
}


function page(title: string, body: string, lang = 'en-AU'): string {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${esc(title)}</title>
<link rel="icon" href="/favicon.ico">
<style>
  :root { color-scheme: light; --ink: #1d2b22; --muted: #5b665f; --paper: #fbfaf5; --line: #d9d4c4; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #e9e6da; color: var(--ink); font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { max-width: 900px; margin: 24px auto; padding: 0 16px; }
  .cert { background: var(--paper); border: 1px solid var(--line); padding: clamp(24px, 6vw, 56px); text-align: center; position: relative; }
  .stripe { display: flex; height: 10px; position: absolute; inset: 0 0 auto 0; }
  .stripe span { flex: 1; }
  .brand { letter-spacing: .18em; text-transform: uppercase; font-weight: 700; font-size: 14px; color: var(--muted); margin: 8px 0 0; }
  h1 { font-family: Georgia, "Times New Roman", serif; font-weight: 400; font-size: clamp(26px, 5vw, 40px); margin: 12px 0 28px; }
  .small { color: var(--muted); margin: 0; }
  .name { font-family: Georgia, "Times New Roman", serif; font-size: clamp(28px, 6vw, 48px); margin: 6px 0 18px; border-bottom: 1px solid var(--line); display: inline-block; padding: 0 12px 6px; overflow-wrap: anywhere; }
  .level { font-weight: 600; font-size: 20px; margin: 4px 0; }
  .score { font-size: 18px; margin: 4px 0 28px; }
  .foot { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: space-between; border-top: 1px solid var(--line); padding-top: 16px; font-size: 13px; color: var(--muted); text-align: left; }
  .note { font-size: 13px; color: var(--muted); margin: 16px 0 0; text-align: left; }
  .actions { margin: 16px 0; display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
  .actions a, .actions button { font: inherit; padding: 8px 16px; border-radius: 6px; border: 1px solid var(--ink); background: var(--ink); color: #fff; text-decoration: none; cursor: pointer; }
  .actions a { background: transparent; color: var(--ink); }
  @media print {
    @page { size: A4 landscape; margin: 12mm; }
    body { background: #fff; }
    main { max-width: none; margin: 0; padding: 0; }
    .actions { display: none; }
    .cert { border: 2px solid var(--line); }
  }
</style>
</head>
<body><main>${body}</main></body>
</html>`
}

export function renderCertificate(row: CertificateRow, appUrl: string): string {
  const nation: Nation = isNation(row.nation) ? row.nation : 'au'
  const info = levelInfo(row.level, nation)
  const date = new Intl.DateTimeFormat(LOCALE[nation].lang, { dateStyle: 'long', timeZone: LOCALE[nation].zone }).format(new Date(row.issued_at))
  const host = (() => {
    try {
      return new URL(appUrl).host
    } catch {
      return appUrl
    }
  })()
  const number = row.token.slice(0, 8).toUpperCase()
  const stripe = servicesOf(nation).map((s) => SERVICE_INFO[s].colour).map((c) => `<span style="background:${c}"></span>`).join('')
  return page(
    `${row.name}: ${info.title}`,
    `<article class="cert">
  <div class="stripe" aria-hidden="true">${stripe}</div>
  <p class="brand">Insignia</p>
  <h1>Certificate of Rank Equivalency</h1>
  <p class="small">This certifies that</p>
  <p class="name">${esc(row.name)}</p>
  <p class="small">passed the Insignia test</p>
  <p class="level">${esc(info.title)}</p>
  <p class="score">scoring ${row.score} out of ${row.total} on ${esc(date)}</p>
  <div class="foot">
    <span>Certificate ${esc(number)}</span>
    <span>Check it at ${esc(host)}/certificate/${esc(row.token)}</span>
    <span>Issued by Amhazing Pty Ltd</span>
  </div>
  <p class="note">${esc(info.summary)} The pass mark is ${info.pass} of ${info.questions}, with ${info.seconds} seconds a question, timed by the server. Insignia is an independent training aid. This certificate records a test score; it is not a qualification of ${AUTHORITIES[nation]}, which have not produced or endorsed it.</p>
</article>
<div class="actions"><button type="button" onclick="window.print()">Print</button><a href="/${nation}">Play Insignia</a></div>`,
    LOCALE[nation].lang,
  )
}

export function renderNotFound(): string {
  return page(
    'Certificate not found',
    `<article class="cert"><p class="brand">Insignia</p><h1>Certificate not found</h1><p class="small">There is no certificate at this address. Check the link, or ask the holder for a new one.</p><div class="actions"><a href="/">Play Insignia</a></div></article>`,
  )
}
