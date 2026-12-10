import assert from "node:assert/strict";
import { lstat, readdir, readFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parse as parseToml } from "smol-toml";

import {
  loadManagedContract,
  resolveContainedPath,
  runReadOnlyRuleSyncMode,
  runRuleSyncCli,
  runStagedRuleSync,
} from "./runner.mjs";

const repositoryRoot = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const approvedServers = ["figma", "higgsfield", "mobile-mcp", "rsc-brain"];

function parseJsonc(source) {
  return JSON.parse(source.replace(/,\s*([}\]])/gu, "$1"));
}

function memoryStream() {
  let content = "";
  return {
    read() {
      return content;
    },
    write(chunk) {
      content += String(chunk);
    },
  };
}

async function exists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (error && typeof error === "object" && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

async function readRepositoryFile(path) {
  return readFile(join(repositoryRoot, path), "utf8");
}

test("loads the RuleSync ownership contract", async () => {
  const contract = await loadManagedContract();

  assert.deepEqual(contract.targets, ["claudecode", "codexcli"]);
  assert.deepEqual(contract.features, [
    "rules",
    "mcp",
    "skills",
    "subagents",
    "hooks",
  ]);
  assert.deepEqual(contract.sharedSkills, []);
  assert.deepEqual(contract.claudeOnlySkills, []);
  assert.equal(contract.managedFiles.includes("AGENTS.md"), true);
  assert.equal(
    contract.managedFiles.some((path) => path.includes("/agents/harness-")),
    false,
  );
  assert.deepEqual(contract.workflowSemanticMarkers, []);
  assert.deepEqual(Object.keys(contract.mcpServers).sort(), approvedServers);
});

test("selects every portable RuleSync surface for both clients", async () => {
  const config = parseJsonc(await readRepositoryFile("rulesync.jsonc"));

  assert.equal(config.global, false);
  assert.equal(config.delete, true);
  assert.deepEqual(config.outputRoots, ["."]);
  for (const target of ["claudecode", "codexcli"]) {
    assert.deepEqual(config.targets[target], {
      mcp: true,
      rules: { includeLocalRoot: false },
      skills: true,
      subagents: true,
      hooks: true,
    });
  }
});

test("keeps the canonical MCP inventory tokenless and target-native", async () => {
  const canonical = parseJsonc(await readRepositoryFile(".rulesync/mcp.jsonc"));

  assert.deepEqual(Object.keys(canonical.mcpServers).sort(), approvedServers);
  assert.equal(canonical.codexcli, undefined);
  assert.deepEqual(canonical.mcpServers["mobile-mcp"], {
    type: "stdio",
    command: "npx",
    args: ["-y", "@mobilenext/mobile-mcp@latest"],
  });
});

test("keeps both committed native MCP outputs semantically aligned", async () => {
  const claude = JSON.parse(await readRepositoryFile(".mcp.json"));
  const codex = parseToml(await readRepositoryFile(".codex/config.toml"));

  assert.deepEqual(Object.keys(claude.mcpServers).sort(), approvedServers);
  assert.deepEqual(Object.keys(codex.mcp_servers).sort(), approvedServers);
  assert.equal(claude.mcpServers["rsc-brain"].url, "http://localhost:8090/mcp");
  assert.equal(codex.mcp_servers["rsc-brain"].url, "http://localhost:8090/mcp");
  for (const server of [
    claude.mcpServers["mobile-mcp"],
    codex.mcp_servers["mobile-mcp"],
  ]) {
    assert.equal(server.command, "npx");
    assert.deepEqual(server.args, ["-y", "@mobilenext/mobile-mcp@latest"]);
  }
});

test("stages root guidance and MCP without the removed harness workflow", async () => {
  const staged = await runStagedRuleSync({ repositoryRoot });
  try {
    assert.equal(await exists(join(staged.outputRoot, ".mcp.json")), true);
    assert.equal(
      await exists(join(staged.outputRoot, ".codex/config.toml")),
      true,
    );
    assert.equal(await exists(join(staged.outputRoot, "AGENTS.md")), true);
    assert.equal(await exists(join(staged.outputRoot, "CLAUDE.md")), true);
    for (const path of [
      ".agents/skills/harness-run",
      ".claude/skills/harness-run",
    ]) {
      assert.equal(await exists(join(staged.outputRoot, path)), false, path);
    }
    assert.deepEqual(await readdir(join(staged.outputRoot, ".claude/agents")), [
      "auditor.md",
    ]);
    assert.deepEqual(await readdir(join(staged.outputRoot, ".codex/agents")), [
      "auditor.toml",
    ]);
    const codexAuditor = parseToml(
      await readFile(
        join(staged.outputRoot, ".codex/agents/auditor.toml"),
        "utf8",
      ),
    );
    assert.equal(codexAuditor.sandbox_mode, "read-only");

    // Both clients run the same Stop hook script, and the staged Claude
    // settings keep the keys that RuleSync does not own.
    const settings = JSON.parse(
      await readFile(join(staged.outputRoot, ".claude/settings.json"), "utf8"),
    );
    const committedSettings = JSON.parse(
      await readRepositoryFile(".claude/settings.json"),
    );
    assert.deepEqual(settings.permissions, committedSettings.permissions);
    const codexHooks = JSON.parse(
      await readFile(join(staged.outputRoot, ".codex/hooks.json"), "utf8"),
    );
    for (const hooks of [settings.hooks, codexHooks.hooks]) {
      assert.match(
        hooks.Stop[0].hooks[0].command,
        /^node .*tooling\/agent-hooks\/verify\.mjs/u,
      );
    }

    // Claude Code also blocks direct edits to generated files. RuleSync
    // replaces the whole `hooks` key, so this hook must come from
    // .rulesync/hooks.jsonc; a hand-written entry does not survive `generate`.
    assert.deepEqual(Object.keys(settings.hooks).sort(), [
      "PreToolUse",
      "Stop",
    ]);
    assert.deepEqual(Object.keys(codexHooks.hooks), ["Stop"]);
    assert.equal(settings.hooks.PreToolUse.length, 1);
    const [protect] = settings.hooks.PreToolUse;
    assert.equal(protect.matcher, "Edit|Write|MultiEdit|NotebookEdit");
    assert.match(
      protect.hooks[0].command,
      /^node .*tooling\/agent-hooks\/protect-generated\.mjs/u,
    );
    for (const rootPath of ["AGENTS.md", "CLAUDE.md"]) {
      const source = await readFile(join(staged.outputRoot, rootPath), "utf8");
      assert.doesNotMatch(source, /harness-run|Orca/u, rootPath);
    }
  } finally {
    const outputRoot = staged.outputRoot;
    await staged.cleanup();
    assert.equal(await exists(outputRoot), false);
  }
});

test("preview and check are byte-stable and report no drift", async () => {
  const contract = await loadManagedContract();
  const paths = [...contract.managedFiles];
  const before = await Promise.all(paths.map(readRepositoryFile));
  const preview = await runReadOnlyRuleSyncMode({
    mode: "preview",
    report() {},
    repositoryRoot,
  });
  const check = await runReadOnlyRuleSyncMode({
    mode: "check",
    report() {},
    repositoryRoot,
  });
  const after = await Promise.all(paths.map(readRepositoryFile));

  assert.deepEqual(preview.changedPaths, []);
  assert.deepEqual(check.changedPaths, []);
  assert.deepEqual(after, before);
});

test("public CLI reports current output and rejects invalid invocation", async () => {
  const stdout = memoryStream();
  const stderr = memoryStream();
  const validExit = await runRuleSyncCli({
    args: ["check"],
    stderr,
    stdout,
  });

  assert.equal(validExit, 0);
  assert.match(stdout.read(), /managed outputs are current/u);
  assert.equal(stderr.read(), "");

  const invalidStderr = memoryStream();
  const invalidExit = await runRuleSyncCli({
    args: [],
    stderr: invalidStderr,
    stdout: memoryStream(),
  });
  assert.equal(invalidExit, 2);
  assert.match(invalidStderr.read(), /Usage:/u);
});

test("rejects repository path traversal", () => {
  assert.throws(() => resolveContainedPath(repositoryRoot, "../outside"));
  assert.equal(
    resolveContainedPath(repositoryRoot, ".rulesync/mcp.jsonc"),
    join(repositoryRoot, ".rulesync/mcp.jsonc"),
  );
});

test("declares RuleSync checks in project automation", async () => {
  const packageDocument = JSON.parse(await readRepositoryFile("package.json"));
  const workflow = await readRepositoryFile(".github/workflows/ci.yml");
  const gitignore = await readRepositoryFile(".gitignore");

  assert.equal(
    packageDocument.scripts["rulesync:preview"],
    "node tooling/rulesync/runner.mjs preview",
  );
  assert.equal(
    packageDocument.scripts["rulesync:generate"],
    "node tooling/rulesync/runner.mjs generate",
  );
  assert.equal(
    packageDocument.scripts["rulesync:check"],
    "node tooling/rulesync/runner.mjs check",
  );
  assert.equal(
    packageDocument.scripts["rulesync:test"],
    "node --test tooling/rulesync/runner.test.mjs",
  );
  assert.equal(packageDocument.devDependencies.rulesync, "16.10.0");
  assert.match(workflow, /^\s{2}rulesync:$/mu);
  assert.match(gitignore, /^\/rulesync\.local\.jsonc$/mu);
});

test("keeps the removed harness and Kiro outputs absent", async () => {
  for (const path of [
    ".kiro",
    ".agents/skills/kiro-impl",
    ".claude/skills/kiro-impl",
  ]) {
    assert.equal(await exists(join(repositoryRoot, path)), false, path);
  }
  for (const path of [
    ".agents/skills/harness-run",
    ".claude/skills/harness-run",
    ".claude/agents/harness-implementer.md",
    ".codex/agents/harness-reviewer.toml",
    ".harness",
  ]) {
    assert.equal(await exists(join(repositoryRoot, path)), false, path);
  }
  for (const path of ["AGENTS.md", "CLAUDE.md"]) {
    assert.equal(await exists(join(repositoryRoot, path)), true, path);
  }
});
