import AU from '../../modules/au/module.json'
import AU_RANKS from '../../modules/au/ranks.json'
import UK_RANKS from '../../modules/uk/ranks.json'
import CL_RANKS from '../../modules/cl/ranks.json'
import NZ_RANKS from '../../modules/nz/ranks.json'
import { MODULES, NATIONS, type Nation } from '../../shared/nations'
import type { InsigniaSpec, Service } from '../insignia/spec'

// Australian Defence Force ranks, Navy (RAN), Army and Air Force (RAAF).
//
// The data lives in the Australian module as config files:
// modules/au/ranks.json (every rank, its code and insignia) and
// modules/au/module.json (the services, code order and deck rows). Its
// sources and rulings are in modules/au/research.md; a change to a rank's
// name, code, equivalence or insignia needs a source added there.
// src/data/ranks.test.ts pins the abbreviations, and src/data/module.test.ts
// checks the files are whole (every id, code, service and insignia known).
//
// Codes are the ADF's own (E-2 … E-10, O-0 … O-10), not NATO codes. Ranks with
// the same code are equivalent across the services.

export interface Rank {
  id: string
  service: Service
  name: string
  /** Female form or alternative title, where one exists. */
  altName?: string
  /** Official abbreviation of the altName, where it has its own. */
  altAbbr?: string
  abbr: string
  code: RankCode
  insignia: InsigniaSpec
  /** Words describing the insignia, shown in the rank guide. */
  describe: string
  note?: string
}

/** The ADF's own codes (Australia). */
export type AuRankCode =
  | 'E-2' | 'E-3' | 'E-4' | 'E-5' | 'E-6' | 'E-7' | 'E-8' | 'E-9' | 'E-10'
  | 'O-0' | 'O-1' | 'O-2' | 'O-3' | 'O-4' | 'O-5' | 'O-6' | 'O-7' | 'O-8' | 'O-9' | 'O-10'

/** NATO STANAG 2116 codes (the United Kingdom and later nations; for Chile and New Zealand, not in NATO, Wikipedia's placements). */
export type NatoRankCode =
  | 'OR-1' | 'OR-2' | 'OR-3' | 'OR-4' | 'OR-5' | 'OR-6' | 'OR-7' | 'OR-8' | 'OR-9'
  | 'OF(D)' | 'OF-1' | 'OF-2' | 'OF-3' | 'OF-4' | 'OF-5' | 'OF-6' | 'OF-7' | 'OF-8' | 'OF-9' | 'OF-10'

/** A rank's code. Same code, same nation: equivalent rank. Codes never compare across nations. */
export type RankCode = AuRankCode | NatoRankCode

/** Seniority order of Australia's codes, lowest first, other ranks then officers. */
export const CODE_ORDER = AU.codeOrder as RankCode[]

/** A nation's seniority order of codes, lowest first. */
export const codeOrderOf = (n: Nation): RankCode[] => MODULES[n].codeOrder as RankCode[]

/** Australia's services. */
export const SERVICES = AU.suits.map((s) => s.id) as Service[]

/** Every nation's services, by id (service ids never repeat across nations). */
export const SERVICE_INFO = Object.fromEntries(
  NATIONS.flatMap((n) => MODULES[n.value].suits.map((s) => [s.id, { name: s.name, short: s.short, colour: s.colour }])),
) as Record<Service, { name: string; short: string; colour: string }>

const BY_NATION: Record<Nation, Rank[]> = {
  au: AU_RANKS as unknown as Rank[],
  uk: UK_RANKS as unknown as Rank[],
  cl: CL_RANKS as unknown as Rank[],
  nz: NZ_RANKS as unknown as Rank[],
}

/** Australia's ranks, the deck's and the rest. JSON widens its literals, so the shape is checked by module.test.ts. */
export const RANKS = BY_NATION.au

/** A nation's ranks, the deck's and the rest (the rank guide's "all ranks"). */
export const ranksOf = (n: Nation): Rank[] => BY_NATION[n]

/** Every nation's ranks. Rank ids are unique only within a nation. */
export const ALL_RANKS: Rank[] = NATIONS.flatMap((n) => BY_NATION[n.value])

export function codeLabel(code: RankCode): string {
  if (code === 'E-10') return 'E-10 (senior appointment)'
  if (code === 'O-0') return 'O-0 (officer in training)'
  if (code === 'OF(D)') return 'OF(D) (officer in training)'
  return code
}
