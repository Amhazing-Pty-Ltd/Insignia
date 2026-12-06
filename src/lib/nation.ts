// Which nation this page plays: the first part of the address (`/au`).
//
// Every nation has its own address, so a link always opens the deck it names.
// The bare address (`/`) opens the player's default nation (Settings), and an
// address that names no nation we have goes there too. The query and hash ride
// along, so Google sign-in's `?signed-in=1` return still lands.

import { NATIONS, isNation, type Nation } from '../../shared/schema'

let current: Nation = NATIONS[0].value

/** The nation in an address path, or null when the path names none. */
export function nationInPath(pathname: string): Nation | null {
  const first = pathname.split('/').filter(Boolean)[0]?.toLowerCase()
  return isNation(first) ? first : null
}

/** Settle the address on a nation before the first render, and remember it. */
export function routeNation(fallback: Nation): Nation {
  const { pathname, search, hash } = window.location
  const named = nationInPath(pathname)
  current = named ?? fallback
  const want = `/${current}`
  if (pathname !== want) window.history.replaceState(null, '', want + search + hash)
  return current
}

/** The nation this page is playing. */
export function currentNation(): Nation {
  return current
}

/**
 * Open another nation's deck: a full page load at its address, so every
 * per-page constant starts again. A hash (`#who-salutes`) reopens a window
 * there.
 */
export function goToNation(nation: Nation, hash = ''): void {
  if (nation !== current) window.location.assign(`/${nation}${hash}`)
}
