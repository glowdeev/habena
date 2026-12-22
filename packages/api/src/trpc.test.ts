import { beforeEach, expect, it } from "vitest";

import { eq } from "@acme/db";
import { user } from "@acme/db/schema";
import {
  createTestSession,
  getTestDb,
  resetTestDb,
  seedUser,
} from "@acme/testing";

import { createTRPCRouter, protectedProcedure } from "./trpc";

const testRouter = createTRPCRouter({
  currentUser: protectedProcedure.query(async ({ ctx }) => {
    const [row] = await ctx.db
      .select()
      .from(user)
      .where(eq(user.id, ctx.session.user.id));
    return row;
  }),
});

type Context = Parameters<typeof testRouter.createCaller>[0];

beforeEach(async () => {
  await resetTestDb();
});

it("rejects an anonymous call to a protected procedure", async () => {
  const caller = testRouter.createCaller({
    db: await getTestDb(),
    authApi: {},
    session: null,
  } as unknown as Context);

  await expect(caller.currentUser()).rejects.toMatchObject({
    code: "UNAUTHORIZED",
  });
});

it("reads the authenticated user from the generic auth schema", async () => {
  const account = await seedUser();
  const caller = testRouter.createCaller({
    db: await getTestDb(),
    authApi: {},
    session: createTestSession(account),
  } as unknown as Context);

  await expect(caller.currentUser()).resolves.toMatchObject({
    id: account.id,
    email: account.email,
  });
});
