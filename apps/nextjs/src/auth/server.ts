import "server-only";

import { cache } from "react";
import { headers } from "next/headers";
import { nextCookies } from "better-auth/next-js";

import { initAuth } from "@acme/auth";

import { env } from "~/env";

const deploymentHost =
  env.VERCEL_ENV === "production"
    ? env.VERCEL_PROJECT_PRODUCTION_URL
    : env.VERCEL_URL;
const baseUrl =
  env.AUTH_URL ??
  (deploymentHost ? `https://${deploymentHost}` : "http://localhost:3000");

const auth = initAuth({
  baseUrl,
  secret: env.AUTH_SECRET,
  extraPlugins: [nextCookies()],
});

const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

export { auth, getSession };
