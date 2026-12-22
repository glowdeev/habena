import { createEnv } from "@t3-oss/env-core";
import { z } from "zod/v4";

function authEnv() {
  return createEnv({
    server: {
      AUTH_SECRET: z.string().min(32),
      AUTH_URL: z.url().optional(),
    },
    runtimeEnv: process.env,
    emptyStringAsUndefined: true,
    skipValidation:
      !!process.env.CI || process.env.npm_lifecycle_event === "lint",
  });
}

export { authEnv };
