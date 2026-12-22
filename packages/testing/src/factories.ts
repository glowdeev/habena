import { user } from "@acme/db/schema";

import { getTestDb } from "./db";

export interface SeedUserInput {
  name?: string;
  email?: string;
}

/** Insert a user and return the row. Defaults are unique per call. */
export async function seedUser(input: SeedUserInput = {}) {
  const db = await getTestDb();
  const id = crypto.randomUUID();
  const now = new Date();

  const [row] = await db
    .insert(user)
    .values({
      id,
      name: input.name ?? `user-${id.slice(0, 8)}`,
      email: input.email ?? `${id}@example.test`,
      emailVerified: true,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  if (!row) throw new Error("seedUser: insert returned no row");
  return row;
}
