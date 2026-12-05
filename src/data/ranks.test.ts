import { describe, expect, it } from 'vitest'
import { RANKS } from './ranks'

// Every abbreviation as Defence writes it, checked 4 Dec 2026 against the
// services' own rank pages (navy.gov.au/about-navy/ranks,
// army.gov.au/about-us/ranks, airforce.gov.au/about-us/ranks) and Defence's
// "Badges of rank". The trail is in modules/au/research.md. Change a value here
// only with a new source recorded there.
const OFFICIAL: Record<string, string> = {
  'navy-smn': 'SMN',
  'navy-ab': 'AB',
  'navy-ls': 'LS',
  'navy-po': 'PO',
  'navy-cpo': 'CPO',
  'navy-wo': 'WO',
  'navy-won': 'WO-N',
  'navy-midn': 'MIDN',
  'navy-aslt': 'ASLT',
  'navy-sblt': 'SBLT',
  'navy-leut': 'LEUT',
  'navy-lcdr': 'LCDR',
  'navy-cmdr': 'CMDR',
  'navy-capt': 'CAPT',
  'navy-cdre': 'CDRE',
  'navy-radm': 'RADM',
  'navy-vadm': 'VADM',
  // The Navy writes ADML. ADM (the US and Royal Navy form) was wrong here until 4 Dec 2026.
  'navy-adm': 'ADML',
  'army-pte': 'PTE',
  'army-lcpl': 'LCPL',
  'army-cpl': 'CPL',
  'army-sgt': 'SGT',
  'army-ssgt': 'SSGT',
  'army-wo2': 'WO2',
  'army-wo1': 'WO1',
  'army-rsma': 'RSM-A',
  'army-ocdt': 'OCDT',
  'army-2lt': '2LT',
  'army-lt': 'LT',
  'army-capt': 'CAPT',
  'army-maj': 'MAJ',
  'army-ltcol': 'LTCOL',
  'army-col': 'COL',
  'army-brig': 'BRIG',
  'army-majgen': 'MAJGEN',
  'army-ltgen': 'LTGEN',
  'army-gen': 'GEN',
  'raaf-ac': 'AC',
  'raaf-lac': 'LAC',
  'raaf-cpl': 'CPL',
  'raaf-sgt': 'SGT',
  'raaf-fsgt': 'FSGT',
  'raaf-woff': 'WOFF',
  'raaf-woffaf': 'WOFF-AF',
  'raaf-offcdt': 'OFFCDT',
  'raaf-pltoff': 'PLTOFF',
  'raaf-flgoff': 'FLGOFF',
  'raaf-fltlt': 'FLTLT',
  'raaf-sqnldr': 'SQNLDR',
  'raaf-wgcdr': 'WGCDR',
  'raaf-gpcapt': 'GPCAPT',
  'raaf-aircdre': 'AIRCDRE',
  'raaf-avm': 'AVM',
  'raaf-airmshl': 'AIRMSHL',
  'raaf-acm': 'ACM',
}

describe('rank abbreviations', () => {
  it('matches the official abbreviation for every rank', () => {
    const ours = Object.fromEntries(RANKS.map((r) => [r.id, r.abbr]))
    expect(ours).toEqual(OFFICIAL)
  })

  it('writes abbreviations the ADF way: capitals, no spaces, no full stops', () => {
    for (const r of RANKS) {
      expect(r.abbr, r.id).toMatch(/^[A-Z0-9-]+$/)
      if (r.altAbbr) expect(r.altAbbr, r.id).toMatch(/^[A-Z0-9-]+$/)
    }
  })

  it('carries the Air Force women\'s forms', () => {
    const byId = Object.fromEntries(RANKS.map((r) => [r.id, r]))
    expect(byId['raaf-ac'].altAbbr).toBe('ACW')
    expect(byId['raaf-lac'].altAbbr).toBe('LACW')
  })
})
