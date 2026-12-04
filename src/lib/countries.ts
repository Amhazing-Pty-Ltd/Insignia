// Country names for pickers and boards, in Australian English, from the
// browser's own Intl data (no bundled name list).

import { COUNTRY_CODES, flag } from '../../shared/people'

const names = (() => {
  try {
    return new Intl.DisplayNames(['en-AU'], { type: 'region' })
  } catch {
    return null
  }
})()

export function countryName(code: string | null): string {
  if (!code) return ''
  return names?.of(code) ?? code
}

/** Every country for a Select, sorted by name, with its flag. */
export const COUNTRY_OPTIONS: { value: string; label: string }[] = COUNTRY_CODES.map((code) => ({ code, name: countryName(code) }))
  .sort((a, b) => a.name.localeCompare(b.name, 'en-AU'))
  .map(({ code, name }) => ({ value: code, label: `${flag(code)} ${name}` }))
