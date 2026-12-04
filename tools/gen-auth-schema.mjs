#!/usr/bin/env node
/**
 * gen-auth-schema — write the Better Auth D1 migration from the INSTALLED
 * better-auth, never from another project's copy.
 *
 * Why: better-auth 1.7.x added `account.issuer`; SpellRR's 1.2.x migration
 * copied into TeacherBot 500'd every signup with "table account has no column
 * named issuer" and misdirected as "User already exists" (20260828). This
 * script dumps the truth via getAuthTables() with the same options auth.ts
 * uses, so a version bump is `npm run auth:schema` + a new migration file.
 *
 *   node tools/gen-auth-schema.mjs > worker/migrations/000N_auth.sql
 */
import { getAuthTables } from "better-auth/db";

const tables = getAuthTables({
  emailAndPassword: { enabled: true },
  socialProviders: { google: { clientId: "x", clientSecret: "x" } },
});

const sqlType = (t) => {
  switch (t) {
    case "string":
    case "date":
      return "text";
    case "boolean":
    case "number":
      return "integer";
    default:
      return Array.isArray(t) ? "text" : "text";
  }
};

const lines = [
  "-- Better Auth core schema, generated from the installed better-auth by",
  "-- tools/gen-auth-schema.mjs — do not hand-edit; regenerate on a version bump.",
  "-- Apply: wrangler d1 migrations apply insignia-dev --local | --remote",
  "",
];

for (const [key, table] of Object.entries(tables)) {
  const name = table.modelName ?? key;
  const cols = [`  "id" text primary key not null`];
  for (const [field, def] of Object.entries(table.fields)) {
    const col = def.fieldName ?? field;
    let line = `  "${col}" ${sqlType(def.type)}`;
    if (def.required) line += " not null";
    if (def.unique) line += " unique";
    if (def.references) {
      line += ` references "${def.references.model}" ("${def.references.field}")`;
    }
    cols.push(line);
  }
  lines.push(`create table if not exists "${name}" (`, cols.join(",\n"), ");", "");
}

process.stdout.write(lines.join("\n"));
