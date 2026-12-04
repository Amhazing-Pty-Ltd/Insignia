// Better Auth, the house way (dash.amhazing.com): Google sign-in on D1,
// re-created per request because the D1 binding is request scoped. The auth
// tables come from worker/migrations/0001_auth.sql, generated from the
// installed better-auth by tools/gen-auth-schema.mjs.
//
// Unlike dash, Insignia is public: anyone with a Google account may sign in,
// so there is no allowlist.

import { betterAuth } from 'better-auth'
import type { Env } from './env'

function trustedOrigins(env: Env): string[] {
  const out = new Set<string>()
  try {
    out.add(new URL(env.APP_URL).origin)
  } catch {
    /* APP_URL unset: nothing to add */
  }
  for (const o of (env.TRUSTED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean)) out.add(o)
  return [...out]
}

export function accountsReady(env: Env): boolean {
  return Boolean(env.DB && env.BETTER_AUTH_SECRET)
}

export function googleReady(env: Env): boolean {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET)
}

export function createAuth(env: Env) {
  const db = env.DB!
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.APP_URL,
    trustedOrigins: trustedOrigins(env),
    database: db as never,
    // Email and password exists only so wrangler dev and the browser drive can
    // sign in without Google. No deployed environment sets the flag.
    emailAndPassword: { enabled: env.DEV_PASSWORD_LOGIN === '1', requireEmailVerification: false },
    ...(googleReady(env)
      ? {
          socialProviders: {
            google: {
              clientId: env.GOOGLE_CLIENT_ID!,
              clientSecret: env.GOOGLE_CLIENT_SECRET!,
              // Identity only: no Google API access, so no offline access or consent prompt.
              prompt: 'select_account',
            },
          },
        }
      : {}),
    session: {
      expiresIn: 60 * 60 * 24 * 60, // 60 days: a phone should stay signed in
      updateAge: 60 * 60 * 24,
    },
    user: {
      deleteUser: {
        enabled: true,
        // D1 enforces foreign keys: Insignia's rows go first, then Better Auth
        // deletes sessions, accounts and the user. Certificates go too, so
        // their verify links stop working; the account panel says so.
        beforeDelete: async (user: { id: string }) => {
          await db.batch(
            ['certificate', 'rank_test', 'run', 'profile'].map((t) => db.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(user.id)),
          )
        },
      },
    },
  })
}

export type Auth = ReturnType<typeof createAuth>
