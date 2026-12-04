// Build shim for the Workers bundle (wired via `alias` in wrangler.jsonc).
//
// kysely 0.29.x (pinned by better-auth) removed DEFAULT_MIGRATION_TABLE and
// DEFAULT_MIGRATION_LOCK_TABLE from its entry point, but
// @better-auth/kysely-adapter still imports them, which breaks esbuild
// bundling. Re-export the real kysely and add the two constants back. Only
// kysely's migrator reads them, and Better Auth does not run it on D1 (we
// manage the auth schema with wrangler D1 migrations), so they are inert.
export * from "../../node_modules/kysely/dist/index.js";

export const DEFAULT_MIGRATION_TABLE = "kysely_migration";
export const DEFAULT_MIGRATION_LOCK_TABLE = "kysely_migration_lock";
