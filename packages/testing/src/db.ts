import { createRequire } from "node:module";
import { PGlite } from "@electric-sql/pglite";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";

import * as schema from "@acme/db/schema";

type Snapshot = Record<string, unknown>;

/** Typed structurally — drizzle-kit's own declarations don't resolve here. */
interface DrizzleKitApi {
  generateDrizzleJson: (
    imports: Record<string, unknown>,
    prevId?: string,
    schemaFilters?: string[],
    casing?: "snake_case" | "camelCase",
  ) => Snapshot;
  generateMigration: (prev: Snapshot, cur: Snapshot) => Promise<string[]>;
}

// drizzle-kit's ESM build uses a dynamic `require` shim that Vite cannot
// transform. Loading the CJS build directly sidesteps the bundler entirely.
const { generateDrizzleJson, generateMigration } = createRequire(
  import.meta.url,
)("drizzle-kit/api") as DrizzleKitApi;

/** Must match `@acme/db/client` or column names won't resolve. */
const CASING = "snake_case" as const;

/**
 * An in-process Postgres (PGlite) with the real Drizzle schema applied.
 *
 * No container, no connection string, no CI secret — a fresh worktree can run
 * the suite immediately.
 */
export type TestDb = ReturnType<typeof createDrizzle>;

const createDrizzle = (client: PGlite) =>
  drizzle({ client, schema, casing: CASING });

let cached: Promise<TestDb> | undefined;

/** Shared per test file — Vitest isolates modules, so files never share state. */
export function getTestDb(): Promise<TestDb> {
  cached ??= (async () => {
    const db = createDrizzle(new PGlite());

    // Diff an empty schema against the real one to get CREATE statements.
    // `pushSchema` would be shorter but takes no casing argument, so it emits
    // camelCase columns while the client queries snake_case ones.
    const empty = generateDrizzleJson({}, undefined, undefined, CASING);
    const target = generateDrizzleJson(schema, undefined, undefined, CASING);
    const statements = await generateMigration(empty, target);

    for (const statement of statements) {
      await db.execute(sql.raw(statement));
    }

    return db;
  })();
  return cached;
}

/** Empty every table. Call in `beforeEach` to keep tests independent. */
export async function resetTestDb(): Promise<void> {
  const db = await getTestDb();
  await db.execute(sql`
    DO $$ DECLARE r RECORD; BEGIN
      FOR r IN (SELECT tablename FROM pg_tables WHERE schemaname = 'public') LOOP
        EXECUTE 'TRUNCATE TABLE ' || quote_ident(r.tablename) || ' RESTART IDENTITY CASCADE';
      END LOOP;
    END $$;
  `);
}
