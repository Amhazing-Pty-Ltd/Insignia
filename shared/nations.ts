// The nations Insignia plays, read from each module's config
// (modules/<id>/module.json): what the app and the Worker both need to know
// about a nation without loading its ranks. The decks themselves are built in
// src/data/deck.ts.
//
// Service ids are unique across nations (Australia's navy, army and raaf; the
// UK's rn, rm, ba and raf; Chile's ach, ech and fach; New Zealand's rnzn,
// nza and rnzaf), so a service names its nation, and a card id
// ("rn-5") is never ambiguous.

import AU from '../modules/au/module.json'
import UK from '../modules/uk/module.json'
import CL from '../modules/cl/module.json'
import NZ from '../modules/nz/module.json'

export type Nation = 'au' | 'uk' | 'cl' | 'nz'

export type AuService = 'navy' | 'army' | 'raaf'
export type UkService = 'rn' | 'rm' | 'ba' | 'raf'
/** Chile: the Armada, the Ejército and the FACh (Fuerza Aérea de Chile). */
export type ClService = 'ach' | 'ech' | 'fach'
/** New Zealand: the Royal New Zealand Navy, the New Zealand Army and the Royal New Zealand Air Force. */
export type NzService = 'rnzn' | 'nza' | 'rnzaf'
/** A suit of a nation's own deck: one of its services. */
export type Service = AuService | UkService | ClService | NzService

/** How a service's rank boards are drawn (src/insignia): the board's cloth and lace. */
export type BoardStyle = 'navy' | 'army' | 'air'

/** The crown on a nation's boards: the Tudor Crown (from 2025 in Australia and the UK) or the St Edward's Crown (New Zealand keeps it). */
export type CrownStyle = 'tudor' | 'st-edward'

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

export interface ModuleConfig {
  id: Nation
  name: string
  title: string
  path: string
  deckVersion: number
  /** Every crown on the nation's boards; Tudor when absent. */
  crown?: CrownStyle
  suits: SuitConfig[]
  codeOrder: string[]
  rows: Record<string, string>[]
  /** What the app says about the nation: language and time zone (certificates), who has not endorsed it, How to play's opening. */
  about: { lang: string; zone: string; authority: string; authorityFull: string; intro: string }
  words: { pile: string; suit: string; suits: string; unit: string; top: string; topReason: string; bottom: string; promote: string }
}

/** Australia's boards predate the board field: its services map to the three styles. */
const AU_BOARDS: Record<AuService, BoardStyle> = { navy: 'navy', army: 'army', raaf: 'air' }

export const MODULES: Record<Nation, ModuleConfig> = {
  au: { ...(AU as unknown as ModuleConfig), suits: (AU.suits as SuitConfig[]).map((s) => ({ ...s, board: AU_BOARDS[s.id as AuService] })) },
  uk: UK as unknown as ModuleConfig,
  cl: CL as unknown as ModuleConfig,
  nz: NZ as unknown as ModuleConfig,
}

/** Nations in menu order. Australia first: the default for a new player. */
export const NATIONS: { value: Nation; label: string; flag: string }[] = [
  { value: 'au', label: 'Australia', flag: 'AU' },
  { value: 'uk', label: 'United Kingdom', flag: 'GB' },
  { value: 'cl', label: 'Chile', flag: 'CL' },
  { value: 'nz', label: 'New Zealand', flag: 'NZ' },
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

/** The crown a nation's boards wear (module.json `crown`): Tudor unless the module says otherwise. */
export const crownOf = (n: Nation): CrownStyle => MODULES[n].crown ?? 'tudor'
