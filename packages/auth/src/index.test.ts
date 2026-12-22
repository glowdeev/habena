import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { beforeEach, expect, it } from "vitest";

import { eq } from "@acme/db";
import { account, session, user } from "@acme/db/schema";
import { getTestDb, resetTestDb } from "@acme/testing";

import { initAuth } from "./index";

// PGlite schema initialization can exceed 10s alongside workspace builds in CI.
beforeEach(async () => {
  await resetTestDb();
}, 30000);

const credentials = {
  name: "Ana",
  email: "ana@example.com",
  password: "test-password-12345",
};

async function createAuth() {
  const database = await getTestDb();
  const auth = initAuth({
    baseUrl: "http://localhost:3000",
    secret: "test-only-secret-with-at-least-32-characters",
    database: drizzleAdapter(database, { provider: "pg" }),
  });
  return { auth, database };
}

it("creates a user and a credential account on sign-up", async () => {
  const { auth, database } = await createAuth();

  const result = await auth.api.signUpEmail({ body: credentials });

  const users = await database.select().from(user);
  expect(users).toHaveLength(1);
  expect(users[0]).toMatchObject({
    id: result.user.id,
    name: credentials.name,
    email: credentials.email,
    emailVerified: false,
  });
  const accounts = await database
    .select()
    .from(account)
    .where(eq(account.userId, result.user.id));
  expect(accounts).toHaveLength(1);
  expect(accounts[0]).toMatchObject({ providerId: "credential" });
  // The password is stored as a hash, never as the submitted text.
  expect(accounts[0]?.password).toEqual(expect.any(String));
  expect(accounts[0]?.password).not.toContain(credentials.password);
});

it("returns a stored session on sign-in with the correct password", async () => {
  const { auth, database } = await createAuth();
  const created = await auth.api.signUpEmail({ body: credentials });

  const result = await auth.api.signInEmail({
    body: { email: credentials.email, password: credentials.password },
  });

  expect(result.user.id).toBe(created.user.id);
  const sessions = await database
    .select()
    .from(session)
    .where(eq(session.token, result.token));
  expect(sessions).toHaveLength(1);
  expect(sessions[0]?.userId).toBe(created.user.id);
});

it("rejects sign-in with a wrong password and stores no session for it", async () => {
  const { auth, database } = await createAuth();
  await auth.api.signUpEmail({ body: credentials });
  const before = await database.select().from(session);

  await expect(
    auth.api.signInEmail({
      body: { email: credentials.email, password: "wrong-password-12345" },
    }),
  ).rejects.toMatchObject({ statusCode: 401 });

  await expect(database.select().from(session)).resolves.toHaveLength(
    before.length,
  );
});

it("rejects a second sign-up with the same email", async () => {
  const { auth, database } = await createAuth();
  await auth.api.signUpEmail({ body: credentials });

  await expect(
    auth.api.signUpEmail({ body: { ...credentials, name: "Other" } }),
  ).rejects.toMatchObject({ statusCode: 422 });

  await expect(database.select().from(user)).resolves.toHaveLength(1);
});
