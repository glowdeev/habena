import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import * as schema from "./schema";

function createDb() {
  const url = process.env.POSTGRES_URL;
  if (!url) {
    throw new Error("Missing POSTGRES_URL");
  }

  // Supabase's transaction pooler (port 6543) does not support prepared
  // statements, so they must be disabled.
  return drizzle({
    client: postgres(url, { prepare: false }),
    schema,
    casing: "snake_case",
  });
}

let instance: ReturnType<typeof createDb> | undefined;

/**
 * Connects on first use, not on import — importing `@acme/api` must not
 * require a database. Tests swap in their own client and never touch this.
 */
const db = new Proxy({} as ReturnType<typeof createDb>, {
  get(_target, property) {
    instance ??= createDb();
    const value: unknown = Reflect.get(instance, property);
    // postgres-js is callable; binding $client would discard methods like end().
    return typeof value === "function" && property !== "$client"
      ? (value as (...args: unknown[]) => unknown).bind(instance)
      : value;
  },
});

export { db };
