import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cp,
  mkdtemp,
  readdir,
  readFile,
  rm,
  symlink,
  unlink,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(new URL("../..", import.meta.url));
const skipped = new Set([
  ".git",
  "node_modules",
  "pnpm-lock.yaml",
  "README.md",
]);
const placeholders = JSON.parse(
  await readFile(join(repositoryRoot, "tooling/habena/placeholders.json")),
);
// After a real init the placeholders are gone, so there is nothing to test.
const skip = placeholders.initialized && "the project is already initialized";
const copies = [];

async function makeCopy() {
  const copyRoot = await mkdtemp(join(tmpdir(), "habena-init-test-"));
  copies.push(copyRoot);
  await cp(repositoryRoot, copyRoot, {
    recursive: true,
    filter: (source) => !["node_modules", ".git"].includes(basename(source)),
  });
  await symlink(
    join(repositoryRoot, "node_modules"),
    join(copyRoot, "node_modules"),
    "junction",
  );
  return copyRoot;
}

function run(copyRoot, script, args) {
  return spawnSync(process.execPath, [join(copyRoot, script), ...args], {
    cwd: copyRoot,
    encoding: "utf8",
  });
}

async function findPlaceholders(directory, words) {
  const hits = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (skipped.has(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      hits.push(...(await findPlaceholders(path, words)));
    } else if (entry.isFile()) {
      const source = (await readFile(path, "utf8")).toLowerCase();
      if (words.some((word) => source.includes(word))) hits.push(path);
    }
  }
  return hits;
}

describe("habena:init", { skip }, () => {
  let copyRoot;

  before(async () => {
    copyRoot = await makeCopy();
  });

  after(async () => {
    for (const root of copies) {
      // Remove the link first so cleanup never touches the real node_modules.
      await unlink(join(root, "node_modules"));
      await rm(root, { force: true, recursive: true });
    }
  });

  test("rejects an invalid scope without changing files", async () => {
    const before = await readFile(join(copyRoot, "package.json"), "utf8");
    const result = run(copyRoot, "tooling/habena/init.mjs", [
      "--name",
      "Demo App",
      "--scope",
      "Demo",
    ]);
    assert.equal(result.status, 2);
    assert.match(result.stderr, /--scope must match/u);
    assert.equal(
      await readFile(join(copyRoot, "package.json"), "utf8"),
      before,
    );
  });

  test("replaces every placeholder and leaves no drift", async () => {
    const result = run(copyRoot, "tooling/habena/init.mjs", [
      "--name",
      "Demo App",
      "--scope",
      "@demo",
    ]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Changed \d+ file\(s\)/u);

    const words = [placeholders.name, placeholders.scope.slice(1)].map((word) =>
      word.toLowerCase(),
    );
    assert.deepEqual(await findPlaceholders(copyRoot, words), []);
    const manifest = JSON.parse(await readFile(join(copyRoot, "package.json")));
    assert.equal(manifest.name, "demo-app");
    const guidance = await readFile(join(copyRoot, "CLAUDE.md"), "utf8");
    assert.match(guidance, /^# Demo App$/mu);

    const check = run(copyRoot, "tooling/rulesync/runner.mjs", ["check"]);
    assert.equal(check.status, 0, check.stderr);
    assert.match(check.stdout, /managed outputs are current/u);
  });

  test("a second run changes nothing", () => {
    const result = run(copyRoot, "tooling/habena/init.mjs", [
      "--name",
      "Other",
      "--scope",
      "@other",
    ]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Already initialized as Demo App/u);
  });

  test("never rescans a new value that contains a placeholder", async () => {
    const otherRoot = await makeCopy();
    const bare = placeholders.scope.slice(1);
    const scope = `@${bare}-tools`;
    const result = run(otherRoot, "tooling/habena/init.mjs", [
      "--name",
      `${placeholders.name} Tools`,
      "--scope",
      scope,
    ]);
    assert.equal(result.status, 0, result.stderr);

    const settings = await readFile(
      join(otherRoot, ".claude/settings.json"),
      "utf8",
    );
    assert.match(settings, new RegExp(`${scope}/db push`, "u"));
    assert.doesNotMatch(settings, new RegExp(`${scope}-tools`, "u"));
    const guidance = await readFile(join(otherRoot, "CLAUDE.md"), "utf8");
    assert.match(guidance, new RegExp(`^# ${placeholders.name} Tools$`, "mu"));
  });
});
