export interface TestUser {
  id: string;
  name: string;
  email: string;
}

/**
 * A session object shaped like better-auth's, without running an auth flow.
 *
 * `protectedProcedure` only checks `ctx.session?.user`, so tests get an
 * authenticated caller by passing a plain object — no cookies, no browser.
 */
export function createTestSession(user: TestUser) {
  const now = new Date();
  return {
    user,
    session: {
      id: crypto.randomUUID(),
      token: crypto.randomUUID(),
      userId: user.id,
      expiresAt: new Date(now.getTime() + 24 * 60 * 60 * 1000),
      createdAt: now,
      updatedAt: now,
    },
  };
}
