// Replace the template's placeholder project name and package scope, then
// regenerate the RuleSync outputs. In the template the whole repository is
// renamed. In a project that only adopted the agent configuration, only that
// configuration is renamed.
// Usage: pnpm habena:init --name "My App" --scope @myapp
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import * as prettier from "prettier";

const root = fileURLToPath(new URL("../..", import.meta.url));
const placeholdersPath = join(root, "tooling/habena/placeholders.json");
const sharedFormatConfig = join(root, "tooling/prettier/index.js");
const namePattern = /^[\p{L}\p{N}][\p{L}\p{N} ._'-]{0,63}$/u;
const scopePattern = /^@[a-z0-9][a-z0-9-]*$/;
const usage =
  'Usage: pnpm habena:init --name "My App" --scope @myapp\n' +
  "  --name   project name, such as My App\n" +
  "  --scope  package scope, matching ^@[a-z0-9][a-z0-9-]*$\n";
// Build output and installed packages are rebuilt, never renamed.
const skippedDirectories = new Set([
  ".cache",
  ".expo",
  ".generated",
  ".git",
  ".next",
  ".orca",
  ".turbo",
  "coverage",
  "dist",
  "node_modules",
  "storybook-static",
]);
const workspaceFolders = ["apps", "packages", "tooling"];

function fail(message) {
  process.stderr.write(`${message}\n${usage}`);
  process.exit(2);
}

function toPosix(path) {
  return path.split("\\").join("/");
}

// A local environment file can hold secrets, so the script never reads or
// changes one. The example file is part of the project.
function isLocalEnvironmentFile(name) {
  return /^\.env(\..+)?$/.test(name) && name !== ".env.example";
}

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (skippedDirectories.has(entry.name)) continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

// The agent configuration that a project copies from the template.
async function listConfigurationFiles() {
  const files = [join(root, ".claude/settings.json")];
  for (const directory of [
    ".rulesync",
    "tooling/rulesync",
    "tooling/agent-hooks",
  ]) {
    files.push(...(await walk(join(root, directory))));
  }
  return files;
}

// Git knows which files belong to the project. Without a repository, walk the
// folders and leave out the generated ones.
async function listProjectFiles() {
  const git = spawnSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { cwd: root, encoding: "utf8", maxBuffer: 256 * 1024 * 1024 },
  );
  if (git.status === 0 && git.stdout) {
    return git.stdout
      .split("\0")
      .filter(Boolean)
      .map((path) => join(root, path));
  }
  return walk(root);
}

// True while a workspace package still has the placeholder scope in its name.
async function hasPlaceholderPackages(scope) {
  for (const folder of workspaceFolders) {
    let entries;
    try {
      entries = await readdir(join(root, folder), { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      try {
        const manifest = JSON.parse(
          await readFile(
            join(root, folder, entry.name, "package.json"),
            "utf8",
          ),
        );
        if (String(manifest.name).startsWith(`${scope}/`)) return true;
      } catch {
        // Not every folder is a package.
      }
    }
  }
  return false;
}

function slugify(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function replaceAllPlaceholders(source, replacements) {
  // One pass, longest placeholder first, so new values are never rescanned.
  const pattern = new RegExp(
    [...replacements.keys()]
      .map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|"),
    "g",
  );
  return source.replace(pattern, (match) => replacements.get(match));
}

let values;
try {
  ({ values } = parseArgs({
    options: { name: { type: "string" }, scope: { type: "string" } },
    strict: true,
  }));
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
const name = values.name?.trim();
const scope = values.scope?.trim();
if (!name || !namePattern.test(name)) {
  fail("--name must be 1-64 letters, digits, spaces, or . _ ' - characters.");
}
if (!scope || !scopePattern.test(scope)) {
  fail("--scope must match ^@[a-z0-9][a-z0-9-]*$, for example @myapp.");
}

const placeholders = JSON.parse(await readFile(placeholdersPath, "utf8"));
if (placeholders.initialized) {
  process.stdout.write(
    `Already initialized as ${placeholders.name} (${placeholders.scope}). Nothing changed.\n`,
  );
  process.exit(0);
}

const oldBare = placeholders.scope.slice(1);
const bare = scope.slice(1);
// A package scope can start with a digit. A URL scheme, a database name and a
// segment of an application identifier cannot, so those get a letter first.
const word = /^[a-z]/.test(bare) ? bare : `app${bare}`;
const replacements = new Map([
  // An application identifier allows no hyphen in a segment.
  [`com.${oldBare}.app`, `com.${word.replaceAll("-", "")}.app`],
  // The local database name must be valid without quotes in SQL.
  [`${oldBare}_app`, `${word.replaceAll("-", "_")}_app`],
  [placeholders.scope, scope],
  [placeholders.name, name],
  [oldBare, word],
]);
// A lockfile hash can contain the bare placeholder by chance, so only the
// package names change there.
const lockfileReplacements = new Map([[`${placeholders.scope}/`, `${scope}/`]]);
// The root README documents the template itself and keeps its examples.
const untouched = new Set(["README.md", "tooling/habena/placeholders.json"]);

const packagePath = join(root, "package.json");
const templateName = "habena";
// Rename every project file in the template itself. Do the same in a project
// whose workspace packages still have the placeholder scope when the new scope
// is different: the rules name those packages, so both must change together.
// In any other project, rename only the agent configuration, because that
// project can use the placeholder word in its own files.
const renamesRepository =
  JSON.parse(await readFile(packagePath, "utf8")).name === templateName ||
  (scope !== placeholders.scope &&
    (await hasPlaceholderPackages(placeholders.scope)));

const rewritten = [];
for (const path of renamesRepository
  ? await listProjectFiles()
  : await listConfigurationFiles()) {
  const file = toPosix(relative(root, path));
  if (untouched.has(file)) continue;
  // This also covers an environment file that Git tracks.
  if (isLocalEnvironmentFile(basename(path))) continue;
  let buffer;
  try {
    buffer = await readFile(path);
  } catch (error) {
    // Git also lists a tracked file that was deleted from the folder.
    if (error?.code === "ENOENT") continue;
    throw error;
  }
  // Images and fonts hold no project name.
  if (buffer.subarray(0, 8000).includes(0)) continue;
  const before = buffer.toString("utf8");
  const after = replaceAllPlaceholders(
    before,
    file === "pnpm-lock.yaml" ? lockfileReplacements : replacements,
  );
  if (after === before) continue;
  await writeFile(path, after);
  rewritten.push({ file, path });
}

// The placeholders are gone now. Record that before the remaining steps, so
// that a second run after a failure cannot replace text inside the new names.
const record = { initialized: true, name, scope };
await writeFile(placeholdersPath, `${JSON.stringify(record, null, 2)}\n`);

// The workspace lint expects dependency names in alphabetical order, and a new
// scope moves the workspace packages to another position in each list.
const dependencyFields = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
];
for (const { file, path } of rewritten) {
  if (!/(^|\/)package\.json$/.test(file)) continue;
  const document = JSON.parse(await readFile(path, "utf8"));
  let reordered = false;
  for (const field of dependencyFields) {
    const entries = Object.entries(document[field] ?? {});
    const sorted = entries.toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    if (sorted.some(([key], index) => key !== entries[index][0])) {
      document[field] = Object.fromEntries(sorted);
      reordered = true;
    }
  }
  if (reordered) {
    await writeFile(path, `${JSON.stringify(document, null, 2)}\n`);
  }
}

// Rename only the template's own root package. A project that already chose
// its package name keeps it.
const manifest = JSON.parse(await readFile(packagePath, "utf8"));
if (manifest.name === templateName) {
  manifest.name = slugify(name) || bare;
  await writeFile(packagePath, `${JSON.stringify(manifest, null, 2)}\n`);
  if (!rewritten.some((entry) => entry.file === "package.json")) {
    rewritten.push({ file: "package.json", path: packagePath });
  }
}

// A new name changes line lengths and table widths, so format what changed.
// The workspace link to the shared configuration still has its old name until
// the next install, so load the renamed file directly.
const formatConfig =
  renamesRepository && existsSync(sharedFormatConfig)
    ? { config: sharedFormatConfig }
    : {};
const resolvePlugin = createRequire(packagePath).resolve;
const ignorePath = [join(root, ".gitignore"), join(root, ".prettierignore")];
const unformatted = [];
for (const { file, path } of rewritten) {
  if (file === "pnpm-lock.yaml") continue;
  try {
    const info = await prettier.getFileInfo(path, {
      ignorePath,
      resolveConfig: false,
    });
    if (info.ignored) continue;
    const config = (await prettier.resolveConfig(path, formatConfig)) ?? {};
    if (!info.inferredParser && !config.parser) continue;
    const plugins = (config.plugins ?? []).map((plugin) =>
      typeof plugin === "string"
        ? pathToFileURL(resolvePlugin(plugin)).href
        : plugin,
    );
    const source = await readFile(path, "utf8");
    const formatted = await prettier.format(source, {
      ...config,
      plugins,
      filepath: path,
    });
    if (formatted !== source) await writeFile(path, formatted);
  } catch {
    // Formatting is cosmetic. The rename is complete without it.
    unformatted.push(file);
  }
}

const changed = [
  ...rewritten.map((entry) => entry.file),
  "tooling/habena/placeholders.json",
];
const areas = new Map();
for (const file of changed) {
  const [first, second] = file.split("/");
  const area = workspaceFolders.includes(first)
    ? `${first}/${second}`
    : second === undefined
      ? "root files"
      : first;
  areas.set(area, (areas.get(area) ?? 0) + 1);
}
process.stdout.write(
  `Replaced "${placeholders.name}" with "${name}" and "${placeholders.scope}" with "${scope}".\n` +
    `Changed ${changed.length} file(s):\n${[...areas]
      .map(([area, count]) => `  ${area}: ${count}\n`)
      .join("")}` +
    (unformatted.length > 0
      ? `Could not format ${unformatted.length} file(s). Run \`pnpm format:fix\` after the install.\n`
      : "") +
    "Running the RuleSync generator...\n",
);

const result = spawnSync(
  process.execPath,
  [join(root, "tooling/rulesync/runner.mjs"), "generate"],
  { cwd: root, stdio: "inherit" },
);
if (result.status !== 0) {
  process.stderr.write(
    "The generator failed. Fix the error above, then run `pnpm rulesync:generate`.\n",
  );
  process.exit(result.status ?? 1);
}

if (renamesRepository) {
  process.stdout.write(
    "Next: run `pnpm install` to link the renamed packages, then `pnpm typecheck`.\n",
  );
}
