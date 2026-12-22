import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFile,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  symlink,
  unlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const repositoryRoot = fileURLToPath(new URL("../..", import.meta.url));
const skippedDirectories = new Set([".git", "node_modules"]);
// The root README documents the template; a lockfile hash can hold any text.
// A test adds a local environment file that the script must leave as it is.
const skippedFiles = new Set(["README.md", "pnpm-lock.yaml", ".env"]);
const placeholders = JSON.parse(
  await readFile(join(repositoryRoot, "tooling/habena/placeholders.json")),
);
const bare = placeholders.scope.slice(1);
// After a real init the placeholders are gone, so there is nothing to test.
const skip = placeholders.initialized && "the project is already initialized";
const copies = [];
// A local environment file with the placeholder in it. The script must never
// read or change such a file.
const environment = `POSTGRES_URL="postgresql://localhost:5435/${bare}_app"\n`;

// The files that a project copies when it adopts only the agent configuration.
function isAgentConfiguration(file) {
  return (
    [
      ".claude/settings.json",
      ".nvmrc",
      "rulesync.jsonc",
      "tooling/habena/init.mjs",
      "tooling/habena/placeholders.json",
    ].includes(file) ||
    [".rulesync/", "tooling/agent-hooks/", "tooling/rulesync/"].some((folder) =>
      file.startsWith(folder),
    )
  );
}

// Copy only the files that belong to the project, not build output.
async function makeCopy({ withGit, only = () => true }) {
  const copyRoot = await mkdtemp(join(tmpdir(), "habena-init-test-"));
  copies.push(copyRoot);
  const listed = spawnSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { cwd: repositoryRoot, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
  );
  assert.equal(listed.status, 0, listed.stderr);
  for (const file of listed.stdout.split("\0").filter(Boolean)) {
    if (!only(file)) continue;
    const target = join(copyRoot, file);
    await mkdir(dirname(target), { recursive: true });
    try {
      await copyFile(join(repositoryRoot, file), target);
    } catch (error) {
      // Git also lists a tracked file that was deleted from the folder.
      if (error?.code !== "ENOENT") throw error;
    }
  }
  await symlink(
    join(repositoryRoot, "node_modules"),
    join(copyRoot, "node_modules"),
    "junction",
  );
  if (withGit) {
    const initialized = spawnSync("git", ["init", "--quiet"], {
      cwd: copyRoot,
      encoding: "utf8",
    });
    assert.equal(initialized.status, 0, initialized.stderr);
  }
  return copyRoot;
}

function run(copyRoot, script, args) {
  return spawnSync(process.execPath, [join(copyRoot, script), ...args], {
    cwd: copyRoot,
    encoding: "utf8",
  });
}

async function findPlaceholders(copyRoot, directory, words) {
  const hits = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (skippedDirectories.has(entry.name)) continue;
      hits.push(...(await findPlaceholders(copyRoot, path, words)));
    } else if (entry.isFile()) {
      const file = relative(copyRoot, path).split("\\").join("/");
      if (skippedFiles.has(file)) continue;
      const buffer = await readFile(path);
      // Images and fonts hold no project name.
      if (buffer.subarray(0, 8000).includes(0)) continue;
      const source = buffer.toString("utf8").toLowerCase();
      if (words.some((word) => source.includes(word))) hits.push(file);
    }
  }
  return hits;
}

describe("habena:init", { skip }, () => {
  let copyRoot;

  before(async () => {
    copyRoot = await makeCopy({ withGit: true });
    // Git lists a tracked file even when an ignore rule matches its name.
    await writeFile(join(copyRoot, ".env"), environment);
    const tracked = spawnSync("git", ["add", "--force", ".env"], {
      cwd: copyRoot,
      encoding: "utf8",
    });
    assert.equal(tracked.status, 0, tracked.stderr);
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

  test("uses the scope placeholder only as the start of a package name", async () => {
    // The scope and the bare word get different new values when a scope starts
    // with a digit. Sample text such as an email address at the placeholder
    // domain would then no longer match the text beside it.
    const allowed = new Set([
      "README.md",
      "pnpm-lock.yaml",
      "tooling/habena/placeholders.json",
      // The import order pattern matches the scope itself.
      "tooling/prettier/index.js",
    ]);
    const listed = spawnSync(
      "git",
      ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
      { cwd: repositoryRoot, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
    );
    assert.equal(listed.status, 0, listed.stderr);
    const outsidePackageName = new RegExp(`${placeholders.scope}(?!/)`, "u");
    const hits = [];
    for (const file of listed.stdout.split("\0").filter(Boolean)) {
      if (allowed.has(file)) continue;
      let buffer;
      try {
        buffer = await readFile(join(repositoryRoot, file));
      } catch (error) {
        if (error?.code === "ENOENT") continue;
        throw error;
      }
      if (buffer.subarray(0, 8000).includes(0)) continue;
      if (outsidePackageName.test(buffer.toString("utf8"))) hits.push(file);
    }
    assert.deepEqual(hits, []);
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
    // A formatting failure is only a warning, so check that there was none.
    assert.doesNotMatch(result.stdout, /Could not format/u);

    const words = [placeholders.name, bare].map((word) => word.toLowerCase());
    assert.deepEqual(await findPlaceholders(copyRoot, copyRoot, words), []);
    const manifest = JSON.parse(await readFile(join(copyRoot, "package.json")));
    assert.equal(manifest.name, "demo-app");
    const guidance = await readFile(join(copyRoot, "CLAUDE.md"), "utf8");
    assert.match(guidance, /^# Demo App$/mu);

    const check = run(copyRoot, "tooling/rulesync/runner.mjs", ["check"]);
    assert.equal(check.status, 0, check.stderr);
    assert.match(check.stdout, /managed outputs are current/u);
  });

  test("renames the packages, the lockfile and the application identifiers", async () => {
    const read = (file) => readFile(join(copyRoot, file), "utf8");

    const api = JSON.parse(await read("packages/api/package.json"));
    assert.equal(api.name, "@demo/api");
    assert.equal(api.dependencies["@demo/db"], "workspace:*");

    const lockfile = await read("pnpm-lock.yaml");
    assert.match(lockfile, /'@demo\/api':/u);
    assert.doesNotMatch(lockfile, new RegExp(`${placeholders.scope}/`, "u"));

    const mobile = await read("apps/expo/app.config.ts");
    assert.match(mobile, /name: "Demo App"/u);
    assert.match(mobile, /scheme: "demo"/u);
    assert.match(mobile, /"com\.demo\.app"/u);
    assert.match(await read(".env.example"), /localhost:5435\/demo_app"/u);
    assert.match(await read("docker-compose.yml"), /^name: demo-app$/mu);
  });

  test("leaves a local environment file that Git tracks as it is", async () => {
    const listed = spawnSync("git", ["ls-files", "--cached", ".env"], {
      cwd: copyRoot,
      encoding: "utf8",
    });
    // The check means nothing unless Git gave this file to the script.
    assert.equal(listed.stdout.trim(), ".env");
    assert.equal(await readFile(join(copyRoot, ".env"), "utf8"), environment);
  });

  test("keeps dependency names in the order that the workspace lint expects", async () => {
    const manifests = ["package.json"];
    for (const group of ["apps", "packages", "tooling"]) {
      for (const entry of await readdir(join(copyRoot, group))) {
        manifests.push(`${group}/${entry}/package.json`);
      }
    }
    let renamed = 0;
    for (const file of manifests) {
      let manifest;
      try {
        manifest = JSON.parse(await readFile(join(copyRoot, file), "utf8"));
      } catch (error) {
        // Not every tooling folder is a package.
        if (error?.code === "ENOENT") continue;
        throw error;
      }
      for (const field of ["dependencies", "devDependencies"]) {
        const names = Object.keys(manifest[field] ?? {});
        renamed += names.filter((name) => name.startsWith("@demo/")).length;
        assert.deepEqual(names, names.toSorted(), `${file} ${field}`);
      }
    }
    // The check means nothing unless renamed packages are in those lists.
    assert.ok(renamed > 20, `only ${renamed} renamed dependencies found`);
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
    // No repository here, so this run finds its files by walking the folders.
    const otherRoot = await makeCopy({ withGit: false });
    // The folder walk must leave a local environment file as it is.
    const environmentPath = join(otherRoot, ".env");
    await writeFile(environmentPath, environment);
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

    // A hyphen is valid in a scope but not in these two identifiers.
    const mobile = await readFile(
      join(otherRoot, "apps/expo/app.config.ts"),
      "utf8",
    );
    assert.match(mobile, new RegExp(`"com\\.${bare}tools\\.app"`, "u"));
    assert.match(
      await readFile(join(otherRoot, ".env.example"), "utf8"),
      new RegExp(`/${bare}_tools_app"`, "u"),
    );
    assert.equal(await readFile(environmentPath, "utf8"), environment);
  });

  describe("after the root package was renamed, with a scope that starts with a digit", () => {
    let otherRoot;

    before(async () => {
      otherRoot = await makeCopy({ withGit: false });
      const packagePath = join(otherRoot, "package.json");
      const manifest = JSON.parse(await readFile(packagePath, "utf8"));
      manifest.name = "my-project";
      await writeFile(packagePath, `${JSON.stringify(manifest, null, 2)}\n`);
      const result = run(otherRoot, "tooling/habena/init.mjs", [
        "--name",
        "Nine Lives",
        "--scope",
        "@9lives",
      ]);
      assert.equal(result.status, 0, result.stderr);
    });

    test("still renames the whole repository and keeps the chosen package name", async () => {
      const read = (file) => readFile(join(otherRoot, file), "utf8");
      assert.equal(JSON.parse(await read("package.json")).name, "my-project");
      const api = JSON.parse(await read("packages/api/package.json"));
      assert.equal(api.name, "@9lives/api");
      assert.equal(api.dependencies["@9lives/db"], "workspace:*");
      assert.match(await read(".claude/settings.json"), /@9lives\/db push/u);
      const words = [placeholders.name, bare].map((word) => word.toLowerCase());
      assert.deepEqual(await findPlaceholders(otherRoot, otherRoot, words), []);
    });

    test("starts the scheme, the database and the application identifier with a letter", async () => {
      const read = (file) => readFile(join(otherRoot, file), "utf8");
      const mobile = await read("apps/expo/app.config.ts");
      assert.match(mobile, /scheme: "app9lives"/u);
      assert.match(mobile, /"com\.app9lives\.app"/u);
      assert.match(await read(".env.example"), /\/app9lives_app"/u);
      assert.match(
        await read("packages/auth/src/index.ts"),
        /"app9lives:\/\/"/u,
      );
    });
  });

  // A project that copied only the agent configuration and has files of its own.
  async function makeAdoptingProject(packageScope) {
    const projectRoot = await makeCopy({
      withGit: false,
      only: isAgentConfiguration,
    });
    const manifest = {
      name: "existing-project",
      private: true,
      type: "module",
    };
    // The placeholder word is common, so a project can use it in its own files.
    const ownFiles = new Map([
      ["package.json", `${JSON.stringify(manifest, null, 2)}\n`],
      [
        "own-notes.md",
        `${placeholders.name} Corp uses ${placeholders.scope}/tools.\n`,
      ],
      [
        "packages/api/package.json",
        `${JSON.stringify({ name: `${packageScope}/api` }, null, 2)}\n`,
      ],
      [
        "packages/api/src/index.js",
        `export const partner = "${placeholders.scope}/tools";\n`,
      ],
    ]);
    for (const [file, text] of ownFiles) {
      await mkdir(dirname(join(projectRoot, file)), { recursive: true });
      await writeFile(join(projectRoot, file), text);
    }
    return { projectRoot, ownFiles };
  }

  async function assertOnlyConfigurationRenamed(projectRoot, ownFiles, scope) {
    for (const [file, text] of ownFiles) {
      assert.equal(await readFile(join(projectRoot, file), "utf8"), text, file);
    }
    const settings = await readFile(
      join(projectRoot, ".claude/settings.json"),
      "utf8",
    );
    assert.match(settings, new RegExp(`${scope}/db push`, "u"));
    const guidance = await readFile(join(projectRoot, "CLAUDE.md"), "utf8");
    assert.match(guidance, /^# Demo App$/mu);
  }

  test("renames only the agent configuration in a project that adopted it", async () => {
    const { projectRoot, ownFiles } = await makeAdoptingProject("@existing");
    const result = run(projectRoot, "tooling/habena/init.mjs", [
      "--name",
      "Demo App",
      "--scope",
      "@demo",
    ]);
    assert.equal(result.status, 0, result.stderr);
    await assertOnlyConfigurationRenamed(projectRoot, ownFiles, "@demo");
  });

  test("renames only the agent configuration when a project keeps the placeholder scope", async () => {
    // A project can use the placeholder scope for its own packages and keep it.
    const { projectRoot, ownFiles } = await makeAdoptingProject(
      placeholders.scope,
    );
    const result = run(projectRoot, "tooling/habena/init.mjs", [
      "--name",
      "Demo App",
      "--scope",
      placeholders.scope,
    ]);
    assert.equal(result.status, 0, result.stderr);
    await assertOnlyConfigurationRenamed(
      projectRoot,
      ownFiles,
      placeholders.scope,
    );
  });
});
