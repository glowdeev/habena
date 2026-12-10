// Tests for the agent hook scripts. Each case runs a hook the way Claude Code
// and Codex run it: JSON on stdin, and the exit code is the answer. Exit code 2
// blocks the agent and sends stderr back to it.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  appendFile,
  mkdir,
  mkdtemp,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const hooksDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = join(hooksDirectory, "../..");
const apiPackage = "@acme/api";
const temporaryRoots = [];

after(async () => {
  for (const root of temporaryRoots) {
    await rm(root, { force: true, recursive: true });
  }
});

function runHook(name, cwd, input = {}) {
  return spawnSync(process.execPath, [join(hooksDirectory, name)], {
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: cwd },
    input: typeof input === "string" ? input : JSON.stringify(input),
  });
}

function git(cwd, ...args) {
  execFileSync(
    "git",
    ["-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid"]
      .concat(args)
      .filter(Boolean),
    { cwd, stdio: "ignore" },
  );
}

// A package script that prints one line and exits with the given code.
function script(code, line) {
  return `node -e "console.error('${line}'); process.exit(${code})"`;
}

// A committed project on `main`. `typecheck` and `apiTest` are the exit codes
// of those scripts; leave one out and the project does not define that check.
async function createProject({ typecheck, apiTest, apiName = apiPackage }) {
  const root = await mkdtemp(join(tmpdir(), "habena-hooks-test-"));
  temporaryRoots.push(root);
  const scripts =
    typecheck === undefined
      ? {}
      : {
          typecheck: script(typecheck, "src/a.ts(1,1): error TS2322: fixture"),
        };
  await writeFile(
    join(root, "package.json"),
    `${JSON.stringify({ name: "fixture", private: true, scripts }, null, 2)}\n`,
  );
  await writeFile(join(root, "README.md"), "# Fixture\n");
  await writeFile(join(root, ".gitignore"), "node_modules\n");
  if (apiTest !== undefined) {
    await mkdir(join(root, "packages/api/src"), { recursive: true });
    await writeFile(
      join(root, "pnpm-workspace.yaml"),
      "packages:\n  - packages/*\n",
    );
    await writeFile(
      join(root, "packages/api/package.json"),
      `${JSON.stringify({
        name: apiName,
        private: true,
        scripts: { test: script(apiTest, "FAIL src/router/fixture.test.ts") },
      })}\n`,
    );
    await writeFile(join(root, "packages/api/src/index.ts"), "export {};\n");
  }
  git(root, "init", "--quiet", "--initial-branch=main");
  git(root, "add", "--all");
  git(root, "commit", "--quiet", "--message", "init");
  return root;
}

describe("verify.mjs (Stop hook)", () => {
  test("does nothing when the project defines no check", async () => {
    const root = await createProject({});
    await writeFile(join(root, "tool.mjs"), "export {};\n");

    const result = runHook("verify.mjs", root);

    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, "");
  });

  test("blocks once when typecheck fails, then lets the agent stop", async () => {
    const root = await createProject({ typecheck: 1 });
    await writeFile(join(root, "a.ts"), "export {};\n");

    const first = runHook("verify.mjs", root);
    assert.equal(first.status, 2, first.stderr);
    assert.match(first.stderr, /pnpm typecheck failed/u);
    assert.match(first.stderr, /error TS2322/u);

    const second = runHook("verify.mjs", root, { stop_hook_active: true });
    assert.equal(second.status, 0, second.stderr);
  });

  test("passes when the checks pass", async () => {
    const root = await createProject({ typecheck: 0, apiTest: 0 });
    await appendFile(join(root, "packages/api/src/index.ts"), "// change\n");

    assert.equal(runHook("verify.mjs", root).status, 0);
  });

  test("runs typecheck when only the root package.json changed", async () => {
    // The status line of an unstaged change starts with a space. The first
    // line once lost that space, and then the first character of its path.
    const root = await createProject({ typecheck: 1 });
    const manifest = JSON.parse(await readFile(join(root, "package.json")));
    await writeFile(
      join(root, "package.json"),
      `${JSON.stringify({ ...manifest, version: "1.0.0" }, null, 2)}\n`,
    );

    const result = runHook("verify.mjs", root);

    assert.equal(result.status, 2, result.stderr);
    assert.match(result.stderr, /pnpm typecheck failed/u);
  });

  test("runs the API tests when one file under packages/ changed", async () => {
    const root = await createProject({ typecheck: 0, apiTest: 1 });
    await appendFile(join(root, "packages/api/src/index.ts"), "// change\n");

    const result = runHook("verify.mjs", root);

    assert.equal(result.status, 2, result.stderr);
    assert.ok(
      result.stderr.includes(`pnpm -F ${apiPackage} test failed`),
      result.stderr,
    );
  });

  test("skips the API tests for a change outside packages/", async () => {
    const root = await createProject({ typecheck: 0, apiTest: 1 });
    await mkdir(join(root, "apps/web"), { recursive: true });
    await writeFile(join(root, "apps/web/page.ts"), "export {};\n");

    assert.equal(runHook("verify.mjs", root).status, 0);
  });

  test("skips the API tests when the API package has another name", async () => {
    const root = await createProject({
      typecheck: 0,
      apiTest: 1,
      apiName: "@other/api",
    });
    await appendFile(join(root, "packages/api/src/index.ts"), "// change\n");

    assert.equal(runHook("verify.mjs", root).status, 0);
  });

  test("ignores a change that is not code or build configuration", async () => {
    const root = await createProject({ typecheck: 1 });
    await appendFile(join(root, "README.md"), "More text.\n");

    assert.equal(runHook("verify.mjs", root).status, 0);
  });

  test("sees a new file inside a new folder", async () => {
    const root = await createProject({ typecheck: 1 });
    await mkdir(join(root, "src/feature"), { recursive: true });
    await writeFile(join(root, "src/feature/a.ts"), "export {};\n");

    assert.equal(runHook("verify.mjs", root).status, 2);
  });

  test("sees a commit on the branch that is not on main", async () => {
    const root = await createProject({ typecheck: 1 });
    git(root, "switch", "--quiet", "--create", "feature");
    await writeFile(join(root, "a.ts"), "export {};\n");
    git(root, "add", "--all");
    git(root, "commit", "--quiet", "--message", "change");

    assert.equal(runHook("verify.mjs", root).status, 2);
  });

  test("still verifies when stdin is not JSON", async () => {
    const root = await createProject({ typecheck: 1 });
    await writeFile(join(root, "a.ts"), "export {};\n");

    assert.equal(runHook("verify.mjs", root, "not json").status, 2);
  });
});

describe("protect-generated.mjs (PreToolUse hook)", () => {
  const edit = (path) => ({ tool_input: { file_path: path } });

  test("blocks an edit to every generated file", async () => {
    const contract = JSON.parse(
      await readFile(join(repositoryRoot, "tooling/rulesync/contract.json")),
    );
    const generated = contract.managedFiles.filter(
      (path) => path !== ".claude/settings.json",
    );
    assert.ok(generated.includes("CLAUDE.md"));
    assert.ok(generated.includes(".codex/hooks.json"));

    for (const path of [...generated, ".claude/rules/new-rule.md"]) {
      const result = runHook(
        "protect-generated.mjs",
        repositoryRoot,
        edit(join(repositoryRoot, path)),
      );
      assert.equal(result.status, 2, path);
      assert.match(result.stderr, /is generated by RuleSync/u, path);
    }
  });

  test("blocks a relative path and a notebook path", () => {
    for (const input of [
      edit("AGENTS.md"),
      { tool_input: { notebook_path: join(repositoryRoot, ".mcp.json") } },
    ]) {
      const result = runHook("protect-generated.mjs", repositoryRoot, input);
      assert.equal(result.status, 2, JSON.stringify(input));
    }
  });

  test("allows the sources and the hand-edited settings file", () => {
    for (const path of [
      // RuleSync writes only its `hooks` key; `permissions` is edited here.
      ".claude/settings.json",
      ".rulesync/hooks.jsonc",
      ".rulesync/rules/api.md",
      "tooling/agent-hooks/verify.mjs",
      "README.md",
    ]) {
      const result = runHook(
        "protect-generated.mjs",
        repositoryRoot,
        edit(join(repositoryRoot, path)),
      );
      assert.equal(result.status, 0, `${path}: ${result.stderr}`);
    }
  });

  test("allows everything when there is nothing to check", async () => {
    const root = await mkdtemp(join(tmpdir(), "habena-hooks-test-"));
    temporaryRoots.push(root);

    for (const [cwd, input] of [
      [root, edit(join(root, "CLAUDE.md"))], // No RuleSync contract here.
      [repositoryRoot, { tool_input: {} }],
      [repositoryRoot, "not json"],
    ]) {
      const result = runHook("protect-generated.mjs", cwd, input);
      assert.equal(result.status, 0, result.stderr);
    }
  });
});
