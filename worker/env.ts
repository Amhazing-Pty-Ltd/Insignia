// Bindings and vars from wrangler.jsonc, plus secrets (wrangler secret put /
// .dev.vars, never in git).
export interface Env {
  ASSETS: Fetcher
  /** Accounts, ranked games, rank tests and certificates. Absent = accounts off (503s). */
  DB?: D1Database
  APP_ENV: string
  /** The site's own URL. Links handed to people are built from this, never from the request Host. */
  APP_URL: string
  BETTER_AUTH_SECRET?: string
  /** Public by design; the secret half is a Worker secret. Both missing = no Google button. */
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  /** Extra origins Better Auth trusts, comma separated (wrangler dev rewrites Origin to the route host). */
  TRUSTED_ORIGINS?: string
  /** "1" turns on email and password sign-in for wrangler dev and browser tests. Never set when deployed. */
  DEV_PASSWORD_LOGIN?: string
}
