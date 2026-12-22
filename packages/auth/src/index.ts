import type { BetterAuthOptions, BetterAuthPlugin } from "better-auth";
import { expo } from "@better-auth/expo";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@acme/db/client";

type Auth = ReturnType<typeof initAuth>;
type Session = Auth["$Infer"]["Session"];

function initAuth(options: {
  baseUrl: string;
  secret: string | undefined;
  extraPlugins?: BetterAuthPlugin[];
  database?: ReturnType<typeof drizzleAdapter>;
}) {
  const config = {
    appName: "acme-app",
    database: options.database ?? drizzleAdapter(db, { provider: "pg" }),
    baseURL: options.baseUrl,
    secret: options.secret,
    emailAndPassword: { enabled: true },
    plugins: [expo(), ...(options.extraPlugins ?? [])],
    trustedOrigins: [options.baseUrl, "acme://"],
  } satisfies BetterAuthOptions;

  return betterAuth(config);
}

export { initAuth };
export type { Auth, Session };
