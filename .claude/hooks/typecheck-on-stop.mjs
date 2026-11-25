// Stop hook: when TypeScript files have uncommitted changes, run
// `pnpm typecheck` before Claude stops. On failure, exit code 2 sends the
// errors back to Claude so it fixes them.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync(0, "utf8"));
// A second stop after this hook already blocked once: let Claude stop, so a
// failure that Claude cannot fix does not cause an endless loop.
if (input.stop_hook_active) process.exit(0);

const root = process.env.CLAUDE_PROJECT_DIR ?? input.cwd;

// Without a root `typecheck` script there is nothing to run: let Claude stop.
try {
  const manifest = JSON.parse(readFileSync(`${root}/package.json`, "utf8"));
  if (typeof manifest.scripts?.typecheck !== "string") process.exit(0);
} catch {
  process.exit(0);
}

let status;
try {
  status = execFileSync("git", ["status", "--porcelain"], {
    cwd: root,
    encoding: "utf8",
  });
} catch {
  process.exit(0);
}

const changesTypeScript = status
  .split("\n")
  .some((line) => /\.(ts|tsx|mts|cts)"?$/.test(line.trim()));
if (!changesTypeScript) process.exit(0);

const result = spawnSync("pnpm typecheck", {
  cwd: root,
  encoding: "utf8",
  shell: true,
});
if (result.status === 0) process.exit(0);

const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.split("\n");
const errors = output.filter((line) => /error TS\d+/.test(line));
const report = (errors.length > 0 ? errors : output).slice(-40).join("\n");
process.stderr.write(
  `pnpm typecheck failed. Fix these errors before you stop:\n${report}\n`,
);
process.exit(2);
