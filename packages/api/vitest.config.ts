import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    maxWorkers: 2,
    // Building the PGlite schema can exceed 10s alongside workspace builds.
    hookTimeout: 30000,
    include: ["src/**/*.test.ts", "scripts/**/*.test.ts"],
    env: {
      // tRPC's timingMiddleware adds a random 100-500ms delay and logs every
      // call unless NODE_ENV is "production". Agents and CI run these often,
      // so keep them fast.
      NODE_ENV: "production",
    },
    onConsoleLog(log) {
      // timingMiddleware logs every procedure call. Keep reviewer output
      // readable — a failing assertion should be the only thing on screen.
      if (log.startsWith("[TRPC]")) return false;
    },
  },
});
