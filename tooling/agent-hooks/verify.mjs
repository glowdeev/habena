// Stop hook for Claude Code and Codex. RuleSync generates the hook entries
// from .rulesync/hooks.jsonc. Before the agent finishes, run `pnpm typecheck`
// when the branch has code changes, and the API integration tests when those
// changes can affect the API. The full `pnpm test` (mobile and web component
// tests) is too heavy to run on every stop; CI runs it. On failure, exit code 2
// sends the errors back to the agent so that it fixes them before it stops.
// Node.js runs this file the same way on every system, so the hook does not
// depend on which shell each tool uses.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const apiPackage = "@acme/api";

let input = {};
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  // No or invalid input: run the checks anyway.
}

// A second stop after this hook already blocked once: let the agent stop, so
// a failure that the agent cannot fix does not cause an endless loop.
if (input.stop_hook_active === true) process.exit(0);

const git = (args, cwd) => {
  try {
    // Remove only the trailing newline. A `git status --porcelain` line can
    // start with a space, and that space is part of its two-column status.
    return execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trimEnd();
  } catch {
    return null;
  }
};

const start = process.env.CLAUDE_PROJECT_DIR ?? input.cwd ?? process.cwd();
const root = git(["rev-parse", "--show-toplevel"], start);
if (!root) process.exit(0);

// A check runs only when the project defines it. A new project has no root
// `typecheck` script and no API package yet, and a check that does not exist
// must not block the agent.
const readManifest = (path) => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};
const hasTypecheck =
  typeof readManifest(join(root, "package.json"))?.scripts?.typecheck ===
  "string";
const apiManifest = readManifest(join(root, "packages/api/package.json"));
const hasApiTests =
  apiManifest?.name === apiPackage &&
  typeof apiManifest.scripts?.test === "string";
if (!hasTypecheck && !hasApiTests) process.exit(0);

// Changed files: uncommitted work plus commits on this branch that are not on
// main yet. Committing before the stop must not skip verification.
const base =
  git(["merge-base", "HEAD", "origin/main"], root) ??
  git(["merge-base", "HEAD", "main"], root);
const status = git(["status", "--porcelain", "--untracked-files=all"], root);
const committed = base ? git(["diff", "--name-only", base, "HEAD"], root) : "";
const changed = [
  ...(status ?? "")
    .split("\n")
    .filter(Boolean)
    .map((line) => line.slice(3).replace(/^.* -> /, "")),
  ...(committed ?? "").split("\n").filter(Boolean),
].map((path) => path.replaceAll('"', ""));

// Only code and build configuration can break typecheck or tests.
const codeOrBuild =
  /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$|(^|\/)(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|turbo\.json|tsconfig[^/]*\.json)$/;
if (!changed.some((path) => codeOrBuild.test(path))) process.exit(0);

// The API integration tests use only the shared packages. A change only in
// apps/ or tooling/ cannot break them, so skip them for such a change.
const rootBuild =
  /^(package\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|turbo\.json|tsconfig[^/]*\.json)$/;
const affectsApi = changed.some(
  (path) =>
    (path.startsWith("packages/") && codeOrBuild.test(path)) ||
    rootBuild.test(path),
);

const checks = [];
if (hasTypecheck) checks.push("typecheck");
if (hasApiTests && affectsApi) checks.push(`-F ${apiPackage} test`);

for (const script of checks) {
  const result = spawnSync(`pnpm ${script}`, {
    cwd: root,
    encoding: "utf8",
    shell: true,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status === 0) continue;
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}${
    result.error ? `\n${result.error.message}` : ""
  }`.split("\n");
  const errors = output.filter((line) =>
    /error TS\d+|FAIL|AssertionError|Error:|✗|×/.test(line),
  );
  const report = (errors.length > 0 ? errors : output).slice(-40).join("\n");
  process.stderr.write(
    `pnpm ${script} failed. Fix these errors before you stop:\n${report}\n`,
  );
  process.exit(2);
}
