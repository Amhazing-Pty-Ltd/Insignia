import type { InsigniaSpec, Service } from '../insignia/spec'

// Australian Defence Force ranks, Navy (RAN), Army and Air Force (RAAF).
//
// Sources (checked 4 Dec 2026; see docs/rank-research.md for the full trail):
// - Defence Pay and Conditions Manual 1.3.40, "Equivalent ranks and
//   classifications" (pay-conditions.defence.gov.au/node/238): the O-10
//   equivalences and the rule that an Army rank reference covers its Navy and
//   RAAF equivalents.
// - Wikipedia, "Australian Defence Force ranks", rank tables and the Commons
//   insignia images they show (current 2025 Army set), cross-checked by eye.
// - Defence news, 1 Aug 2025, "Defence emblems reflect new reign": the
//   St Edward's Crown is being replaced by King Charles III's Tudor Crown, so
//   every crown here is drawn as a Tudor Crown.
// - Abbreviations (checked 4 Dec 2026 against the services' own rank pages,
//   navy.gov.au/about-navy/ranks, army.gov.au/about-us/ranks and
//   airforce.gov.au/about-us/ranks, plus Defence's "Badges of rank"): Navy
//   Admiral is ADML, not ADM. Pinned by src/data/ranks.test.ts.
// - The deck's 2 (checked 5 Dec 2026): the pay manual's table sets Able
//   Seaman, "Private Proficient" (a pay point, no badge) and Leading
//   Aircraftman at E03; Defence's skill-recognition guide
//   (defence.gov.au/adf-members-families/military-life-cycle/transition/
//   military-skill-recognition) lists Lance Corporal as their equivalent. The
//   deck pairs Lance Corporal with them; its code stays E-4 here. Ruling:
//   Harry, 20261205. See src/data/deck.ts.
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

export type RankCode =
  | 'E-2' | 'E-3' | 'E-4' | 'E-5' | 'E-6' | 'E-7' | 'E-8' | 'E-9' | 'E-10'
  | 'O-0' | 'O-1' | 'O-2' | 'O-3' | 'O-4' | 'O-5' | 'O-6' | 'O-7' | 'O-8' | 'O-9' | 'O-10'

/** Seniority order of the codes, lowest first, other ranks then officers. */
export const CODE_ORDER: RankCode[] = [
  'E-2', 'E-3', 'E-4', 'E-5', 'E-6', 'E-7', 'E-8', 'E-9', 'E-10',
  'O-0', 'O-1', 'O-2', 'O-3', 'O-4', 'O-5', 'O-6', 'O-7', 'O-8', 'O-9', 'O-10',
]

export const SERVICES: Service[] = ['navy', 'army', 'raaf']

export const SERVICE_INFO: Record<Service, { name: string; short: string; colour: string }> = {
  navy: { name: 'Royal Australian Navy', short: 'Navy', colour: '#1b2f6b' },
  army: { name: 'Australian Army', short: 'Army', colour: '#b3262e' },
  raaf: { name: 'Royal Australian Air Force', short: 'Air Force', colour: '#4a9bd4' },
}

export const RANKS: Rank[] = [
  // ── Navy ────────────────────────────────────────────────────────────────
  { id: 'navy-smn', service: 'navy', name: 'Seaman', abbr: 'SMN', code: 'E-2',
    insignia: { kind: 'blank' }, describe: 'No rank badge.' },
  { id: 'navy-ab', service: 'navy', name: 'Able Seaman', abbr: 'AB', code: 'E-3',
    insignia: { kind: 'knot' }, describe: 'A figure-of-eight knot.' },
  { id: 'navy-ls', service: 'navy', name: 'Leading Seaman', abbr: 'LS', code: 'E-5',
    insignia: { kind: 'anchor' }, describe: 'A fouled anchor (an anchor with its rope wrapped around it).' },
  { id: 'navy-po', service: 'navy', name: 'Petty Officer', abbr: 'PO', code: 'E-6',
    insignia: { kind: 'crossed-anchors' }, describe: 'Crossed anchors under a crown.' },
  { id: 'navy-cpo', service: 'navy', name: 'Chief Petty Officer', abbr: 'CPO', code: 'E-8',
    insignia: { kind: 'anchor-wreath' }, describe: 'An anchor in a wreath, under a crown.' },
  { id: 'navy-wo', service: 'navy', name: 'Warrant Officer', abbr: 'WO', code: 'E-9',
    insignia: { kind: 'arms', wreath: false }, describe: 'The Commonwealth Coat of Arms (drawn here as a simple star and shield).' },
  { id: 'navy-won', service: 'navy', name: 'Warrant Officer of the Navy', abbr: 'WO-N', code: 'E-10',
    insignia: { kind: 'arms', wreath: true }, describe: 'The Coat of Arms inside a wreath (drawn here as a simple star and shield).',
    note: 'An appointment held by one person at a time, not a separate rank.' },
  { id: 'navy-midn', service: 'navy', name: 'Midshipman', abbr: 'MIDN', code: 'O-0',
    insignia: { kind: 'navy-midshipman' }, describe: 'A white patch with a button.',
    note: 'An officer in training.' },
  { id: 'navy-aslt', service: 'navy', name: 'Acting Sub Lieutenant', abbr: 'ASLT', code: 'O-1',
    insignia: { kind: 'navy-lace', stripes: ['n'] }, describe: 'One gold stripe with the curl, the same as a Sub Lieutenant.' },
  { id: 'navy-sblt', service: 'navy', name: 'Sub Lieutenant', abbr: 'SBLT', code: 'O-2',
    insignia: { kind: 'navy-lace', stripes: ['n'] }, describe: 'One gold stripe with the curl.' },
  { id: 'navy-leut', service: 'navy', name: 'Lieutenant', abbr: 'LEUT', code: 'O-3',
    insignia: { kind: 'navy-lace', stripes: ['n', 'n'] }, describe: 'Two gold stripes.' },
  { id: 'navy-lcdr', service: 'navy', name: 'Lieutenant Commander', abbr: 'LCDR', code: 'O-4',
    insignia: { kind: 'navy-lace', stripes: ['n', 't', 'n'] }, describe: 'Two gold stripes with a thin one between them.' },
  { id: 'navy-cmdr', service: 'navy', name: 'Commander', abbr: 'CMDR', code: 'O-5',
    insignia: { kind: 'navy-lace', stripes: ['n', 'n', 'n'] }, describe: 'Three gold stripes.' },
  { id: 'navy-capt', service: 'navy', name: 'Captain', abbr: 'CAPT', code: 'O-6',
    insignia: { kind: 'navy-lace', stripes: ['n', 'n', 'n', 'n'] }, describe: 'Four gold stripes.',
    note: 'A Navy Captain (O-6) is three levels senior to an Army Captain (O-3).' },
  { id: 'navy-cdre', service: 'navy', name: 'Commodore', abbr: 'CDRE', code: 'O-7',
    insignia: { kind: 'navy-board', emblem: 'anchor', stars: 1 },
    describe: 'Gold shoulder board: crown, fouled anchor and one star. On the sleeve, one broad stripe.' },
  { id: 'navy-radm', service: 'navy', name: 'Rear Admiral', abbr: 'RADM', code: 'O-8',
    insignia: { kind: 'navy-board', emblem: 'sword-baton', stars: 2 },
    describe: 'Gold shoulder board: crown, crossed sword and baton, two stars.' },
  { id: 'navy-vadm', service: 'navy', name: 'Vice Admiral', abbr: 'VADM', code: 'O-9',
    insignia: { kind: 'navy-board', emblem: 'sword-baton', stars: 3 },
    describe: 'Gold shoulder board: crown, crossed sword and baton, three stars.' },
  { id: 'navy-adm', service: 'navy', name: 'Admiral', abbr: 'ADML', code: 'O-10',
    insignia: { kind: 'navy-board', emblem: 'sword-baton', stars: 4 },
    describe: 'Gold shoulder board: crown, crossed sword and baton, four stars.',
    note: 'Held when a naval officer is Chief of the Defence Force.' },

  // ── Army ────────────────────────────────────────────────────────────────
  { id: 'army-pte', service: 'army', name: 'Private', abbr: 'PTE', code: 'E-2',
    insignia: { kind: 'blank' }, describe: 'No rank badge.',
    note: '"Private Proficient" (E-3) is a pay point, not a separate rank, and has no badge.' },
  { id: 'army-lcpl', service: 'army', name: 'Lance Corporal', altName: 'Lance Bombardier (artillery)', abbr: 'LCPL', code: 'E-4',
    insignia: { kind: 'chevrons', count: 1 }, describe: 'One chevron.',
    note: 'The Navy and Air Force have no E-4 rank. In the game it is the 2, beside Able Seaman and Leading Aircraftman: the Army has no E-3 rank, and Defence lists Lance Corporal as their equivalent for skill recognition.' },
  { id: 'army-cpl', service: 'army', name: 'Corporal', altName: 'Bombardier (artillery)', abbr: 'CPL', code: 'E-5',
    insignia: { kind: 'chevrons', count: 2 }, describe: 'Two chevrons.' },
  { id: 'army-sgt', service: 'army', name: 'Sergeant', abbr: 'SGT', code: 'E-6',
    insignia: { kind: 'chevrons', count: 3 }, describe: 'Three chevrons.' },
  { id: 'army-ssgt', service: 'army', name: 'Staff Sergeant', abbr: 'SSGT', code: 'E-7',
    insignia: { kind: 'chevrons', count: 3, crown: true }, describe: 'Three chevrons under a crown.',
    note: 'The Army no longer promotes to Staff Sergeant; serving holders keep the rank.' },
  { id: 'army-wo2', service: 'army', name: 'Warrant Officer Class 2', abbr: 'WO2', code: 'E-8',
    insignia: { kind: 'crown' }, describe: 'A crown.' },
  { id: 'army-wo1', service: 'army', name: 'Warrant Officer Class 1', abbr: 'WO1', code: 'E-9',
    insignia: { kind: 'arms', wreath: false }, describe: 'The Commonwealth Coat of Arms (drawn here as a simple star and shield).' },
  { id: 'army-rsma', service: 'army', name: 'Regimental Sergeant Major of the Army', abbr: 'RSM-A', code: 'E-10',
    insignia: { kind: 'arms', wreath: true }, describe: 'The Coat of Arms inside a wreath (drawn here as a simple star and shield).',
    note: 'An appointment held by one person at a time, not a separate rank.' },
  { id: 'army-ocdt', service: 'army', name: 'Officer Cadet', abbr: 'OCDT', code: 'O-0',
    insignia: { kind: 'army-cadet' }, describe: 'A white band across the slide.',
    note: 'At the Royal Military College, Duntroon the title is Staff Cadet (SCDT), with "RMC" on the slide.' },
  { id: 'army-2lt', service: 'army', name: 'Second Lieutenant', abbr: '2LT', code: 'O-1',
    insignia: { kind: 'army-officer', pips: 1, crown: false, swordBaton: false }, describe: 'One star ("pip").',
    note: 'Rarely used now: Duntroon graduates are commissioned as Lieutenants.' },
  { id: 'army-lt', service: 'army', name: 'Lieutenant', abbr: 'LT', code: 'O-2',
    insignia: { kind: 'army-officer', pips: 2, crown: false, swordBaton: false }, describe: 'Two stars ("pips").' },
  { id: 'army-capt', service: 'army', name: 'Captain', abbr: 'CAPT', code: 'O-3',
    insignia: { kind: 'army-officer', pips: 3, crown: false, swordBaton: false }, describe: 'Three pips.',
    note: 'An Army Captain (O-3) is equivalent to a Navy Lieutenant, not a Navy Captain.' },
  { id: 'army-maj', service: 'army', name: 'Major', abbr: 'MAJ', code: 'O-4',
    insignia: { kind: 'army-officer', pips: 0, crown: true, swordBaton: false }, describe: 'A crown.' },
  { id: 'army-ltcol', service: 'army', name: 'Lieutenant Colonel', abbr: 'LTCOL', code: 'O-5',
    insignia: { kind: 'army-officer', pips: 1, crown: true, swordBaton: false }, describe: 'A crown above one pip.' },
  { id: 'army-col', service: 'army', name: 'Colonel', abbr: 'COL', code: 'O-6',
    insignia: { kind: 'army-officer', pips: 2, crown: true, swordBaton: false }, describe: 'A crown above two pips.' },
  { id: 'army-brig', service: 'army', name: 'Brigadier', abbr: 'BRIG', code: 'O-7',
    insignia: { kind: 'army-officer', pips: 3, crown: true, swordBaton: false }, describe: 'A crown above three pips set in a triangle.' },
  { id: 'army-majgen', service: 'army', name: 'Major General', abbr: 'MAJGEN', code: 'O-8',
    insignia: { kind: 'army-officer', pips: 1, crown: false, swordBaton: true }, describe: 'One pip above a crossed sword and baton.' },
  { id: 'army-ltgen', service: 'army', name: 'Lieutenant General', abbr: 'LTGEN', code: 'O-9',
    insignia: { kind: 'army-officer', pips: 0, crown: true, swordBaton: true }, describe: 'A crown above a crossed sword and baton.' },
  { id: 'army-gen', service: 'army', name: 'General', abbr: 'GEN', code: 'O-10',
    insignia: { kind: 'army-officer', pips: 1, crown: true, swordBaton: true }, describe: 'A crown, one pip, and a crossed sword and baton.',
    note: 'Held when an Army officer is Chief of the Defence Force.' },

  // ── Air Force ───────────────────────────────────────────────────────────
  { id: 'raaf-ac', service: 'raaf', name: 'Aircraftman', altName: 'Aircraftwoman', altAbbr: 'ACW', abbr: 'AC', code: 'E-2',
    insignia: { kind: 'blank' }, describe: 'No rank badge.' },
  { id: 'raaf-lac', service: 'raaf', name: 'Leading Aircraftman', altName: 'Leading Aircraftwoman', altAbbr: 'LACW', abbr: 'LAC', code: 'E-3',
    insignia: { kind: 'chevrons', count: 1 }, describe: 'One chevron.' },
  { id: 'raaf-cpl', service: 'raaf', name: 'Corporal', abbr: 'CPL', code: 'E-5',
    insignia: { kind: 'chevrons', count: 2 }, describe: 'Two chevrons.' },
  { id: 'raaf-sgt', service: 'raaf', name: 'Sergeant', abbr: 'SGT', code: 'E-6',
    insignia: { kind: 'chevrons', count: 3 }, describe: 'Three chevrons.' },
  { id: 'raaf-fsgt', service: 'raaf', name: 'Flight Sergeant', abbr: 'FSGT', code: 'E-8',
    insignia: { kind: 'chevrons', count: 3, crown: true }, describe: 'Three chevrons under a crown.' },
  { id: 'raaf-woff', service: 'raaf', name: 'Warrant Officer', abbr: 'WOFF', code: 'E-9',
    insignia: { kind: 'arms', wreath: false }, describe: 'The Commonwealth Coat of Arms (drawn here as a simple star and shield).' },
  { id: 'raaf-woffaf', service: 'raaf', name: 'Warrant Officer of the Air Force', abbr: 'WOFF-AF', code: 'E-10',
    insignia: { kind: 'arms', wreath: true }, describe: 'The Coat of Arms inside a wreath (drawn here as a simple star and shield).',
    note: 'An appointment held by one person at a time, not a separate rank.' },
  { id: 'raaf-offcdt', service: 'raaf', name: 'Officer Cadet', abbr: 'OFFCDT', code: 'O-0',
    insignia: { kind: 'raaf-cadet' }, describe: 'A white tab with a button.',
    note: 'An officer in training.' },
  { id: 'raaf-pltoff', service: 'raaf', name: 'Pilot Officer', abbr: 'PLTOFF', code: 'O-1',
    insignia: { kind: 'raaf-lace', stripes: ['t'] }, describe: 'One thin stripe.' },
  { id: 'raaf-flgoff', service: 'raaf', name: 'Flying Officer', abbr: 'FLGOFF', code: 'O-2',
    insignia: { kind: 'raaf-lace', stripes: ['n'] }, describe: 'One stripe.' },
  { id: 'raaf-fltlt', service: 'raaf', name: 'Flight Lieutenant', abbr: 'FLTLT', code: 'O-3',
    insignia: { kind: 'raaf-lace', stripes: ['n', 'n'] }, describe: 'Two stripes.' },
  { id: 'raaf-sqnldr', service: 'raaf', name: 'Squadron Leader', abbr: 'SQNLDR', code: 'O-4',
    insignia: { kind: 'raaf-lace', stripes: ['n', 't', 'n'] }, describe: 'Two stripes with a thin one between them.' },
  { id: 'raaf-wgcdr', service: 'raaf', name: 'Wing Commander', abbr: 'WGCDR', code: 'O-5',
    insignia: { kind: 'raaf-lace', stripes: ['n', 'n', 'n'] }, describe: 'Three stripes.' },
  { id: 'raaf-gpcapt', service: 'raaf', name: 'Group Captain', abbr: 'GPCAPT', code: 'O-6',
    insignia: { kind: 'raaf-lace', stripes: ['n', 'n', 'n', 'n'] }, describe: 'Four stripes.' },
  { id: 'raaf-aircdre', service: 'raaf', name: 'Air Commodore', abbr: 'AIRCDRE', code: 'O-7',
    insignia: { kind: 'raaf-lace', stripes: ['b'] }, describe: 'One broad stripe.' },
  { id: 'raaf-avm', service: 'raaf', name: 'Air Vice-Marshal', abbr: 'AVM', code: 'O-8',
    insignia: { kind: 'raaf-lace', stripes: ['b', 'n'] }, describe: 'One broad stripe and one stripe.' },
  { id: 'raaf-airmshl', service: 'raaf', name: 'Air Marshal', abbr: 'AIRMSHL', code: 'O-9',
    insignia: { kind: 'raaf-lace', stripes: ['b', 'n', 'n'] }, describe: 'One broad stripe and two stripes.' },
  { id: 'raaf-acm', service: 'raaf', name: 'Air Chief Marshal', abbr: 'ACM', code: 'O-10',
    insignia: { kind: 'raaf-lace', stripes: ['b', 'n', 'n', 'n'] }, describe: 'One broad stripe and three stripes.',
    note: 'Held when an Air Force officer is Chief of the Defence Force.' },
]

export function rankFor(service: Service, code: RankCode): Rank | undefined {
  return RANKS.find((r) => r.service === service && r.code === code)
}

export function codeLabel(code: RankCode): string {
  if (code === 'E-10') return 'E-10 (senior appointment)'
  if (code === 'O-0') return 'O-0 (officer in training)'
  return code
}
