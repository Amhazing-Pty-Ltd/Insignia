// The nations Insignia plays, read from each module's config
// (modules/<id>/module.json): what the app and the Worker both need to know
// about a nation without loading its ranks. The decks themselves are built in
// src/data/deck.ts.
//
// Service ids are unique across nations (Australia's navy, army and raaf; the
// UK's rn, rm, ba and raf; Chile's ach, ech and fach), so a service names its nation, and a card id
// ("rn-5") is never ambiguous.

import AU from '../modules/au/module.json'
import UK from '../modules/uk/module.json'
import CL from '../modules/cl/module.json'

export type Nation = 'au' | 'uk' | 'cl'

export type AuService = 'navy' | 'army' | 'raaf'
export type UkService = 'rn' | 'rm' | 'ba' | 'raf'
/** Chile: the Armada, the Ejército and the FACh (Fuerza Aérea de Chile). */
export type ClService = 'ach' | 'ech' | 'fach'
/** A suit of a nation's own deck: one of its services. */
export type Service = AuService | UkService | ClService

/** How a service's rank boards are drawn (src/insignia): the board's cloth and lace. */
export type BoardStyle = 'navy' | 'army' | 'air'

export interface SuitConfig {
  id: Service
  name: string
  short: string
  colour: string
  board?: BoardStyle
  boardFill?: string
  boardEdge?: string
  /** Printed at the foot of the full board in the rank guide; the nation's name in capitals when absent. */
  boardText?: string
}

/**
 * Whether a rank is saluted, for Who salutes? (src/salute): a commissioned
 * officer is; an officer in training and every other rank are not. A rank the
 * sources do not settle is never dealt where its answer turns on it.
 */
export type SaluteStatus = 'officer' | 'training' | 'other' | 'unsettled'

/** A nation's saluting rules (module.json `salute`), sourced in its research.md. */
export interface SaluteConfig {
  /** Codes whose ranks are saluted (commissioned officers). Every other code is 'other'. */
  officers: string[]
  /** Ranks whose status differs from their code's, by rank id. */
  ranks?: Record<string, SaluteStatus>
  /** Junior officers' codes: two of them on different rows are never dealt (the sources do not agree they salute each other). */
  juniorOfficers: string[]
  /** What a wrongly saluted rank says: one of the ranks ('other') or an officer in training ('training'). */
  lines: { other: string; training: string }
}

export interface ModuleConfig {
  id: Nation
  name: string
  title: string
  path: string
  deckVersion: number
  suits: SuitConfig[]
  codeOrder: string[]
  rows: Record<string, string>[]
  /** What the app says about the nation: language and time zone (certificates), who has not endorsed it, How to play's opening. */
  about: { lang: string; zone: string; authority: string; authorityFull: string; intro: string }
  words: { pile: string; suit: string; suits: string; unit: string; top: string; topReason: string; bottom: string; promote: string }
  /** Who salutes? rules; a nation without them does not offer the game. */
  salute?: SaluteConfig
}

/** Australia's boards predate the board field: its services map to the three styles. */
const AU_BOARDS: Record<AuService, BoardStyle> = { navy: 'navy', army: 'army', raaf: 'air' }

export const MODULES: Record<Nation, ModuleConfig> = {
  au: { ...(AU as unknown as ModuleConfig), suits: (AU.suits as SuitConfig[]).map((s) => ({ ...s, board: AU_BOARDS[s.id as AuService] })) },
  uk: UK as unknown as ModuleConfig,
  cl: CL as unknown as ModuleConfig,
}

/** Nations in menu order. Australia first: the default for a new player. */
export const NATIONS: { value: Nation; label: string; flag: string }[] = [
  { value: 'au', label: 'Australia', flag: 'AU' },
  { value: 'uk', label: 'United Kingdom', flag: 'GB' },
  { value: 'cl', label: 'Chile', flag: 'CL' },
]

export const isNation = (v: unknown): v is Nation => NATIONS.some((n) => n.value === v)

export const servicesOf = (n: Nation): Service[] => MODULES[n].suits.map((s) => s.id)

const SUITS = new Map<Service, SuitConfig & { nation: Nation }>(
  (Object.keys(MODULES) as Nation[]).flatMap((n) => MODULES[n].suits.map((s) => [s.id, { ...s, nation: n }] as const)),
)

export const isService = (v: unknown): v is Service => SUITS.has(v as Service)

export function suitConfig(s: Service): SuitConfig & { nation: Nation } {
  const c = SUITS.get(s)
  if (!c) throw new Error(`Unknown service ${s}`)
  return c
}

export const nationOfService = (s: Service): Nation => suitConfig(s).nation

/** "Tri-service" for three services, "All four services" for four. */
export function allServicesLabel(n: Nation): { label: string; name: string } {
  const count = MODULES[n].suits.length
  return count === 3 ? { label: 'Tri-service', name: 'tri-service' } : { label: `All ${count === 4 ? 'four' : count} services`, name: `${count === 4 ? 'four' : count}-service` }
}
