// Who is signed in, and what this server can do. One provider at the top of
// the app; components read it with useAccount().

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactElement, type ReactNode } from 'react'
import type { Health, Me } from '../../shared/api'
import { api, ApiError } from './api'

export interface Account {
  /** Null until the first answer, and while offline. */
  health: Health | null
  me: Me | null
  /** The first check has finished (online or not). */
  ready: boolean
  /** The last check could not reach the server. */
  offline: boolean
  /** Signed in on a server whose accounts work: ranked deals are possible. */
  canRank: boolean
  refresh: () => Promise<void>
  signOut: () => Promise<void>
}

const AccountContext = createContext<Account | null>(null)

export function AccountProvider({ children }: { children: ReactNode }): ReactElement {
  const [health, setHealth] = useState<Health | null>(null)
  const [me, setMe] = useState<Me | null>(null)
  const [ready, setReady] = useState(false)
  const [offline, setOffline] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const h = await api.health()
      setHealth(h)
      setOffline(false)
      if (!h.accounts) setMe(null)
      else {
        try {
          setMe(await api.me())
        } catch (e) {
          if (e instanceof ApiError && e.status === 401) setMe(null)
          else throw e
        }
      }
    } catch (e) {
      // Offline: keep whatever we last knew, so a signed-in player stays signed in on the train.
      if (e instanceof ApiError && e.status === 0) setOffline(true)
    } finally {
      setReady(true)
    }
  }, [])

  useEffect(() => {
    void refresh()
    const back = () => void refresh()
    window.addEventListener('online', back)
    return () => window.removeEventListener('online', back)
  }, [refresh])

  const signOut = useCallback(async () => {
    await api.signOut()
    setMe(null)
  }, [])

  const value = useMemo<Account>(
    () => ({ health, me, ready, offline, canRank: Boolean(health?.accounts && me && !offline), refresh, signOut }),
    [health, me, ready, offline, refresh, signOut],
  )
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>
}

export function useAccount(): Account {
  const a = useContext(AccountContext)
  if (!a) throw new Error('useAccount outside AccountProvider')
  return a
}
