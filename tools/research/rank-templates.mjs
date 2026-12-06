// Rank data for every nation, from Wikipedia's "Ranks and Insignia of
// (Non) NATO Armies / Navies / Air Forces" templates: one table per nation,
// service and band (OF officers, OR other ranks), each cell placed under its
// NATO code (STANAG 2116). This is the scaffold a nation module starts from,
// never the module itself: names and codes come out, abbreviations and
// insignia drawings do not, and every draft needs review against the
// nation's own sources before a deck is drawn from it.
//
//   NODE_USE_ENV_PROXY=1 node tools/research/rank-templates.mjs list    # template titles → cache
//   NODE_USE_ENV_PROXY=1 node tools/research/rank-templates.mjs fetch   # raw wikitext → cache (slow, polite)
//   node tools/research/rank-templates.mjs build                        # cache → modules/<id>/ranks.draft.json
//
// The cache (tools/research/.cache) is gitignored. Wikipedia text is CC BY-SA
// 4.0, so the drafts are too (as is all research in this repo).

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const CACHE = join(ROOT, 'tools', 'research', '.cache')
const RAW = join(CACHE, 'raw')
const UA = 'rank-research-script/0.1' // generic: names no project or person
const DELAY_MS = 1200
const TODAY = new Date().toISOString().slice(0, 10)

const FAMILIES = ['NATO', 'Non NATO']
const SERVICES = { Armies: 'army', Navies: 'navy', 'Air Forces': 'air' }
const prefixes = FAMILIES.flatMap((f) => Object.keys(SERVICES).map((s) => `Ranks and Insignia of ${f} ${s}/`))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(url) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const r = await fetch(url, { headers: { 'user-agent': UA } })
    if (r.status === 429 || r.status >= 500) {
      const wait = 30_000 * 2 ** attempt
      console.error(`  ${r.status}, waiting ${wait / 1000}s`)
      await sleep(wait)
      continue
    }
    return r
  }
  throw new Error(`gave up on ${url}`)
}

const rawUrl = (title) => `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(title.replace(/ /g, '_'))}&action=raw`
const pageUrl = (title) => `https://en.wikipedia.org/wiki/${encodeURI(title.replace(/ /g, '_'))}`
const cacheFile = (title) => join(RAW, `${title.replace(/^Template:/, '').replace(/[/:]/g, '__')}.txt`)

async function list() {
  // Special:PrefixIndex, not the API: the API rate-limits shared egress pools
  // hard (429 for half an hour), while the ordinary page is served normally.
  mkdirSync(CACHE, { recursive: true })
  const titles = new Set()
  for (const prefix of prefixes) {
    let from = null
    for (;;) {
      const q = new URLSearchParams({ title: 'Special:PrefixIndex', prefix, namespace: '10' })
      if (from) q.set('from', from)
      const html = (await (await get(`https://en.wikipedia.org/w/index.php?${q}`)).text()).replace(/&amp;/g, '&')
      const block = html.split('mw-prefixindex-body')[1]?.split('mw-prefixindex-nav')[0] ?? html
      for (const m of block.matchAll(/title="(Template:Ranks and Insignia of [^"]+)"/g)) titles.add(m[1].replace(/&#039;/g, "'"))
      const next = /href="[^"]*Special:PrefixIndex[^"]*?[?&]from=([^&"]+)[^"]*"[^>]*>Next page/.exec(html)?.[1]
      await sleep(DELAY_MS)
      if (!next || decodeURIComponent(next).replace(/[_+]/g, ' ') === from) break
      from = decodeURIComponent(next).replace(/[_+]/g, ' ')
    }
    console.log(`${prefix}: ${titles.size} so far`)
  }
  writeFileSync(join(CACHE, 'titles.json'), JSON.stringify([...titles], null, 1))
}

async function fetchAll() {
  mkdirSync(RAW, { recursive: true })
  const index = isoIndex()
  // Only tables for a present-day nation; historical and unmatched ones are skipped.
  const titles = JSON.parse(readFileSync(join(CACHE, 'titles.json'), 'utf8')).filter((t) => {
    const p = parseTitle(t)
    return p && !t.endsWith('/Blank') && nationOf(p.entity, index)
  })
  console.log(`${titles.length} tables to fetch`)
  const blanks = new Set()
  let n = 0
  for (const title of titles) {
    if (existsSync(cacheFile(title))) continue
    const r = await get(rawUrl(title))
    const text = r.ok ? await r.text() : ''
    writeFileSync(cacheFile(title), text)
    for (const m of text.matchAll(/\{\{\s*(Ranks and Insignia of [^}|]*?\/Blank)\s*\}\}/g)) blanks.add(`Template:${m[1]}`)
    if (++n % 25 === 0) console.log(`${n} fetched`)
    await sleep(DELAY_MS)
  }
  // Wikipedia has renamed some tables ("Ranks and insignia of NATO armies/…"),
  // leaving a redirect under the old title: fetch the page it points to and
  // cache it under the title we know.
  for (const title of titles) {
    for (let hop = 0; hop < 3; hop++) {
      const text = existsSync(cacheFile(title)) ? readFileSync(cacheFile(title), 'utf8') : ''
      const to = /^#REDIRECT\s*\[\[([^\]]+)\]\]/i.exec(text.trim())?.[1]
      if (!to) break
      writeFileSync(cacheFile(title), await (await get(rawUrl(to))).text())
      await sleep(DELAY_MS)
    }
  }
  // The blank header templates the nation tables name, which hold the code
  // columns: from every cached table (an earlier run may have fetched it),
  // plus the NATO ones, whose code rows also serve the non-NATO tables.
  for (const f of readdirSync(join(CACHE, 'raw'))) {
    const text = readFileSync(join(CACHE, 'raw', f), 'utf8')
    for (const m of text.matchAll(/\{\{\s*(Ranks and Insignia of [^}|]*?\/Blank)\s*\}\}/g)) blanks.add(`Template:${m[1]}`)
  }
  for (const b of NATO_BLANKS) blanks.add(b)
  for (const title of blanks) {
    if (existsSync(cacheFile(title))) continue
    writeFileSync(cacheFile(title), await (await get(rawUrl(title))).text())
    await sleep(DELAY_MS)
  }
  console.log(`done: ${n} new`)
}

// ---- wikitext ----

/** Split at `sep` where it is not inside [[…]] or {{…}}. */
function splitTop(s, sep) {
  const out = []
  let depth = 0
  let cur = ''
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2)
    if (two === '[[' || two === '{{') {
      depth++
      cur += two
      i++
      continue
    }
    if ((two === ']]' || two === '}}') && depth > 0) {
      depth--
      cur += two
      i++
      continue
    }
    if (depth === 0 && s.startsWith(sep, i)) {
      out.push(cur)
      cur = ''
      i += sep.length - 1
      continue
    }
    cur += s[i]
  }
  out.push(cur)
  return out
}

/** Official sources cited inside the template (its <ref> cite templates). */
function citations(text) {
  const out = []
  for (const m of text.matchAll(/\{\{\s*cite[^]*?\}\}/gi)) {
    const url = /\|\s*url\s*=\s*([^|}\s]+)/i.exec(m[0])?.[1]
    const title = /\|\s*title\s*=\s*([^|}]+)/i.exec(m[0])?.[1]?.trim()
    if (url && !out.some((c) => c.url === url)) out.push({ url, title: title ?? null })
  }
  return out
}

function stripMarkup(text) {
  return text
    .replace(/<!--[^]*?-->/g, '')
    .replace(/<ref[^>]*\/>/gi, '')
    .replace(/<ref[^>]*>[^]*?<\/ref>/gi, '')
    .replace(/<noinclude>[^]*?<\/noinclude>/gi, '')
    .replace(/<\/?includeonly>/gi, '')
    .replace(/<\/?onlyinclude>/gi, '')
}

/** Table rows as cells: { attrs, content, colspan, rowspan }. */
function rows(text) {
  const out = []
  let row = null
  for (const line of text.split('\n')) {
    const t = line.trim()
    if (t.startsWith('{|') || t.startsWith('|}')) continue
    if (t.startsWith('|-')) {
      row = []
      out.push(row)
      continue
    }
    if (t.startsWith('|') || t.startsWith('!')) {
      if (!row) {
        row = []
        out.push(row)
      }
      const body = t.slice(1)
      for (const part of splitTop(body, body.includes('!!') ? '!!' : '||')) {
        const bits = splitTop(part, '|')
        let attrs = ''
        let content = part
        if (bits.length > 1 && /^\s*([a-z-]+\s*=)/i.test(bits[0]) && !bits[0].includes('[[')) {
          attrs = bits[0]
          content = bits.slice(1).join('|')
        }
        row.push({
          attrs,
          content: content.trim(),
          colspan: Number(/colspan\s*=\s*"?(\d+)/i.exec(attrs)?.[1] ?? 1),
          rowspan: Number(/rowspan\s*=\s*"?(\d+)/i.exec(attrs)?.[1] ?? 1),
        })
      }
      continue
    }
    if (row?.length && t) row[row.length - 1].content += `\n${t}`
  }
  return out.filter((r) => r.length)
}

/** Lay rows out on a grid, honouring rowspan, so each cell knows its first column. */
function grid(rs) {
  const taken = []
  return rs.map((cells, r) => {
    let col = 0
    return cells.map((c) => {
      while (taken[r]?.[col]) col++
      const placed = { ...c, col }
      for (let dr = 0; dr < c.rowspan; dr++) for (let dc = 0; dc < c.colspan; dc++) ((taken[r + dr] ??= [])[col + dc] = true)
      col += c.colspan
      return placed
    })
  })
}

function plain(s) {
  return s
    .replace(/\[\[(?:File|Image):[^\]]*\]\]/gi, '')
    .replace(/\{\{\s*(?:lang|transl)\s*\|[^|}]*\|([^|}]*)(?:\|[^}]*)?\}\}/gi, '$1')
    .replace(/\{\{\s*(?:nowrap|small|nobold|resize)\s*\|(?:[^|}]*\|)?([^}]*)\}\}/gi, '$1')
    .replace(/\{\{\s*(?:sfn|efn|refn|citation needed|cn|navbar)[^}]*\}\}/gi, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, '$2')
    .replace(/\[\[([^\]]*)\]\]/g, '$1')
    .replace(/\[(https?:[^\s\]]+)\s+([^\]]*)\]/g, '$2')
    .replace(/<br\s*\/?>/gi, ' / ')
    .replace(/<[^>]+>/g, '')
    .replace(/'''?/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s/]+|[\s/]+$/g, '')
    .trim()
}

const images = (s) => [...s.matchAll(/\[\[(?:File|Image):([^|\]]+)/gi)].map((m) => m[1].trim())
const firstLink = (s) => /\[\[(?!File:|Image:)([^\]|#]+)/i.exec(s)?.[1]?.trim() ?? null

/** Column → NATO code, from a blank header template. */
function codeColumns(blankText) {
  const header = rows(stripMarkup(blankText)).find((r) => r.some((c) => /\b(OF|OR)[-‐–]?\s*\(?[\dD]/.test(c.content)))
  if (!header) return null
  const cols = []
  for (const c of grid([header])[0]) for (let i = 0; i < c.colspan; i++) cols[c.col + i] = plain(c.content).replace(/[‐–]/g, '-').replace(/\s+/g, '')
  return cols
}

function parseTitle(title) {
  const m = /^Template:Ranks and Insignia of (NATO|Non NATO) (Armies|Navies|Air Forces)\/(OF|OR)\/(.+)$/.exec(title)
  if (!m) return null
  return { family: m[1], service: SERVICES[m[2]], band: m[3], entity: m[4].trim() }
}

const NATO_BLANKS = [
  'Template:Ranks and Insignia of NATO Armed Forces/OF/Blank',
  'Template:Ranks and Insignia of NATO Armies/OR/Blank',
  'Template:Ranks and Insignia of NATO Navies/OR/Blank',
  'Template:Ranks and Insignia of NATO Air Forces/OR/Blank',
]

/**
 * Column codes for a table. A non-NATO blank carries only group headings
 * ("Senior NCOs"), but its columns are the NATO grid's (the same colspans,
 * and the insignia files are named by NATO code), so when its own header has
 * no codes the NATO blank for the same band and service stands in, provided
 * the widths agree.
 */
function columnsFor(blankTitle, t) {
  const own = existsSync(cacheFile(blankTitle)) ? readFileSync(cacheFile(blankTitle), 'utf8') : null
  const cols = own ? codeColumns(own) : null
  if (cols) return { cols, from: blankTitle }
  const svc = { army: 'Armies', navy: 'Navies', air: 'Air Forces' }[t.service]
  const nato = t.band === 'OF' ? NATO_BLANKS[0] : `Template:Ranks and Insignia of NATO ${svc}/OR/Blank`
  if (!existsSync(cacheFile(nato))) return { cols: null, from: null }
  const natoCols = codeColumns(readFileSync(cacheFile(nato), 'utf8'))
  if (own && natoCols && width(own) !== null && width(own) !== natoCols.length) return { cols: null, from: null }
  return { cols: natoCols, from: natoCols ? `${nato} (grid shared with ${blankTitle.replace('Template:', '')})` : null }
}

/** Total colspan of a blank's widest row, or null. */
function width(blankText) {
  let best = null
  for (const r of rows(stripMarkup(blankText))) {
    const w = r.reduce((n, c) => n + (c.colspan ?? 1), 0)
    if (best === null || w > best) best = w
  }
  return best
}

function blankFor(text, t) {
  const named = /\{\{\s*(Ranks and Insignia of [^}|]*?\/Blank)\s*\}\}/.exec(text)?.[1]
  if (named) return `Template:${named}`
  const svc = { army: 'Armies', navy: 'Navies', air: 'Air Forces' }[t.service]
  return t.band === 'OF' ? `Template:Ranks and Insignia of ${t.family} Armed Forces/OF/Blank` : `Template:Ranks and Insignia of ${t.family} ${svc}/OR/Blank`
}

/** One nation table → ranks, senior first, each under the NATO code(s) of its columns. */
function parseTable(title) {
  const t = parseTitle(title)
  const text = readFileSync(cacheFile(title), 'utf8')
  if (!text.trim()) return null
  const blankTitle = blankFor(text, t)
  const { cols, from } = columnsFor(blankTitle, t)
  const placed = grid(rows(stripMarkup(text)))
  const ranks = []
  let pictures = null
  for (const row of placed) {
    const cells = row.filter((c) => !(c.rowspan > 1 && c.col === 0)) // the nation's own label
    if (cells.some((c) => images(c.content).length)) {
      pictures = cells
      continue
    }
    for (const c of cells) {
      const name = plain(c.content)
      if (!name || /^(no equivalent|none|—|-|n\/a)$/i.test(name)) continue
      if (/^nato ?code$|^rank group$/i.test(name)) continue // a header row copied into the table
      const codes = cols ? [...new Set(cols.slice(c.col, c.col + c.colspan).filter(Boolean))] : []
      const pic = pictures?.find((p) => p.col <= c.col && c.col < p.col + p.colspan) ?? pictures?.find((p) => p.col === c.col)
      ranks.push({ codes, name, link: firstLink(c.content), images: pic ? images(pic.content) : [] })
    }
  }
  return { ...t, template: title, url: pageUrl(title), blank: from, sources: citations(text), ranks }
}

// ---- nations ----

const ALIASES = {
  'czech republic': 'CZ', czechia: 'CZ', turkey: 'TR', türkiye: 'TR', russia: 'RU', 'ivory coast': 'CI', "côte d'ivoire": 'CI',
  'north korea': 'KP', 'south korea': 'KR', 'east timor': 'TL', 'timor-leste': 'TL', 'cape verde': 'CV', 'the gambia': 'GM', gambia: 'GM',
  'democratic republic of the congo': 'CD', 'republic of the congo': 'CG', 'eswatini': 'SZ', swaziland: 'SZ', 'vatican city': 'VA',
  'united states': 'US', 'united kingdom': 'GB', 'people\'s republic of china': 'CN', china: 'CN', taiwan: 'TW', 'republic of china': 'TW',
  burma: 'MM', myanmar: 'MM', laos: 'LA', vietnam: 'VN', syria: 'SY', iran: 'IR', bolivia: 'BO', venezuela: 'VE', tanzania: 'TZ',
  moldova: 'MD', palestine: 'PS', 'state of palestine': 'PS', 'north macedonia': 'MK', macedonia: 'MK', brunei: 'BN', micronesia: 'FM',
  'bosnia and herzegovina': 'BA', 'são tomé and príncipe': 'ST', 'sao tome and principe': 'ST', 'saint kitts and nevis': 'KN',
  'antigua and barbuda': 'AG', 'trinidad and tobago': 'TT', 'papua new guinea': 'PG', 'new zealand': 'NZ', 'south africa': 'ZA',
  'south sudan': 'SS', 'central african republic': 'CF', 'dominican republic': 'DO', 'equatorial guinea': 'GQ', 'guinea-bissau': 'GW',
  'sri lanka': 'LK', 'saudi arabia': 'SA', 'united arab emirates': 'AE', 'el salvador': 'SV', 'costa rica': 'CR', 'sierra leone': 'SL',
  'burkina faso': 'BF', 'kosovo': 'XK', abkhazia: null, 'south ossetia': null, transnistria: null, 'northern cyprus': null,
  'sahrawi arab democratic republic': 'EH', somaliland: null, artsakh: null,
}

const RETIRED = new Set(['AN', 'BU', 'CS', 'DD', 'DY', 'EU', 'EZ', 'FX', 'HV', 'NH', 'NT', 'QO', 'RH', 'SU', 'TP', 'UK', 'UN', 'VD', 'YD', 'YU', 'ZR'])

function isoIndex() {
  const dn = new Intl.DisplayNames(['en'], { type: 'region' })
  const out = new Map()
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b)
      let name
      try {
        name = dn.of(code)
      } catch {
        continue
      }
      // Reserved and withdrawn codes share their country's name in Intl
      // (FX Metropolitan France, DD, NH, RH …): skip them.
      if (RETIRED.has(code)) continue
      if (name && name !== code) out.set(name.toLowerCase(), code)
    }
  for (const [k, v] of Object.entries(ALIASES)) if (v) out.set(k, v)
  return out
}

/** "United States Marine Corps" → { code: 'US', extra: 'Marine Corps' }. */
function nationOf(entity, index) {
  const e = entity.toLowerCase().replace(/_/g, ' ').trim()
  if (e in ALIASES && ALIASES[e] === null) return null
  if (/\d/.test(e)) return null
  if (index.has(e)) return { code: index.get(e), extra: null }
  let best = null
  for (const [name, code] of index) if (e.startsWith(`${name} `) && (!best || name.length > best.name.length)) best = { name, code }
  // Historical tables ("Germany (1935–1945)", "… Pre-1941") are left out.
  if (best && /\d/.test(entity)) return null
  if (best) return { code: best.code, extra: entity.slice(best.name.length).trim() || null }
  return null
}

const moduleId = (code) => (code === 'GB' ? 'uk' : code.toLowerCase())

function build() {
  const titles = JSON.parse(readFileSync(join(CACHE, 'titles.json'), 'utf8')).filter((t) => !t.endsWith('/Blank') && parseTitle(t))
  const index = isoIndex()
  const dn = new Intl.DisplayNames(['en-AU'], { type: 'region' })
  const byNation = new Map()
  const unmapped = []
  for (const title of titles) {
    if (!existsSync(cacheFile(title))) continue
    const t = parseTitle(title)
    const nation = nationOf(t.entity, index)
    if (!nation) {
      unmapped.push(t.entity)
      continue
    }
    const table = parseTable(title)
    if (!table?.ranks.length) continue
    const entry = byNation.get(nation.code) ?? { code: nation.code, tables: [] }
    entry.tables.push({ ...table, force: nation.extra })
    byNation.set(nation.code, entry)
  }
  const coverage = []
  for (const { code, tables } of [...byNation.values()].sort((a, b) => a.code.localeCompare(b.code))) {
    const id = moduleId(code)
    const dir = join(ROOT, 'modules', id)
    mkdirSync(dir, { recursive: true })
    const nato = tables.some((x) => x.family === 'NATO')
    tables.sort((a, b) => ['army', 'navy', 'air'].indexOf(a.service) - ['army', 'navy', 'air'].indexOf(b.service) || (a.force ?? '').localeCompare(b.force ?? '') || a.band.localeCompare(b.band))
    const draft = {
      nation: code,
      id,
      name: dn.of(code),
      nato,
      status: 'draft: machine-extracted from Wikipedia, not reviewed. Names and NATO codes only; no abbreviations, insignia specs or deck rows.',
      licence: 'CC BY-SA 4.0: adapted from English Wikipedia (its contributors), CC BY-SA 4.0; see each table\'s url for history and authors',
      extracted: TODAY,
      tool: 'tools/research/rank-templates.mjs',
      tables: tables.map((x) => ({
        service: x.service,
        force: x.force,
        band: x.band,
        template: x.template,
        url: x.url,
        codesFrom: x.blank,
        sources: x.sources,
        ranks: x.ranks,
      })),
    }
    writeFileSync(join(dir, 'ranks.draft.json'), `${JSON.stringify(draft, null, 1)}\n`)
    const research = join(dir, 'research.md')
    // A stub nobody has edited yet is rewritten; a reviewed file never is.
    if (!existsSync(research) || /machine-extracted draft[^\n]*\n?[^\n]*Not reviewed/.test(readFileSync(research, 'utf8'))) writeFileSync(research, researchStub(draft))
    const count = (svc) => tables.filter((x) => x.service === svc).reduce((n, x) => n + x.ranks.length, 0)
    coverage.push({ id, code, name: draft.name, nato, army: count('army'), navy: count('navy'), air: count('air'), forces: [...new Set(tables.map((x) => x.force).filter(Boolean))] })
  }
  writeFileSync(join(ROOT, 'docs', 'nations-coverage.md'), coverageDoc(coverage, unmapped))
  console.log(`${coverage.length} nations written; ${new Set(unmapped).size} entities unmapped`)
}

function researchStub(d) {
  const sources = d.tables.flatMap((x) => x.sources)
  const seen = new Set()
  const official = sources.filter((s) => (seen.has(s.url) ? false : seen.add(s.url)))
  return `# ${d.name}: rank research (draft)

Licence: CC BY-SA 4.0. The draft is adapted from English Wikipedia's rank
tables by their contributors (CC BY-SA 4.0); each table's page, linked
below, carries its history and authors. Insignia images are on Wikimedia
Commons under their own licences and are referenced by name, not copied.

Status: **machine-extracted draft, ${d.extracted}. Not reviewed.**
\`ranks.draft.json\` holds every rank Wikipedia's comparative tables list for
${d.name}${d.nato ? ' (a NATO member)' : ''}, placed under its NATO code (STANAG 2116),
with the Commons file name of each insignia image for checking by eye. It was
written by \`tools/research/rank-templates.mjs\`; re-running the tool rewrites
the draft but never this file.

Before a deck can be drawn, this nation needs what Australia's module has:
the ranks checked against the nation's own sources, official abbreviations,
an insignia spec for every rank in the renderer's parts, the deck rows (one
rank per service per row, same code means equivalent), and Harry's review.
See \`docs/plan-all-nations.md\`.

## Sources

| Source | Used for | How it was read |
|---|---|---|
${d.tables.map((x) => `| [${x.template.replace(/^Template:/, '')}](${x.url}) | ${x.service}${x.force ? ` (${x.force})` : ''} ${x.band} names and NATO codes | Raw wikitext, ${d.extracted} |`).join('\n')}

Cited by those tables (the nation's own sources, not yet read here):

${official.length ? official.map((s) => `- ${s.title ? `${s.title}: ` : ''}<${s.url}>`).join('\n') : '- none cited'}
`
}

function coverageDoc(rows, unmapped) {
  const uniq = [...new Set(unmapped)].sort()
  return `# Nations coverage

Generated by \`tools/research/rank-templates.mjs build\` on ${TODAY} from
Wikipedia's comparative rank tables. Counts are ranks found per service
(officers and other ranks together). A nation listed here has a
\`modules/<id>/ranks.draft.json\` and a draft \`research.md\`; none of them is
a playable deck yet. Australia (\`au\`) is the only finished module, and the
United Kingdom (\`uk\`) has reviewed-for-Harry research beside its draft.

| Module | Nation | NATO | Army | Navy | Air | Other forces |
|---|---|---|---|---|---|---|
${rows.map((r) => `| \`${r.id}\` | ${r.name} | ${r.nato ? 'yes' : ''} | ${r.army || ''} | ${r.navy || ''} | ${r.air || ''} | ${r.forces.join(', ')} |`).join('\n')}

${rows.length} nations.${uniq.length ? `\n\nTables not matched to a nation (left out): ${uniq.join(', ')}.` : ''}
`
}

const cmd = process.argv[2]
if (cmd === 'list') await list()
else if (cmd === 'fetch') await fetchAll()
else if (cmd === 'build') build()
else console.log('usage: rank-templates.mjs list | fetch | build')
