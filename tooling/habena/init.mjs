// Replace the template's placeholder project name and package scope, then
// regenerate the RuleSync outputs. Usage: pnpm habena:init --name "My App" --scope @myapp
import { spawnSync } from "node:child_process";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import * as prettier from "prettier";

const root = fileURLToPath(new URL("../..", import.meta.url));
const placeholdersPath = join(root, "tooling/habena/placeholders.json");
const namePattern = /^[\p{L}\p{N}][\p{L}\p{N} ._'-]{0,63}$/u;
const scopePattern = /^@[a-z0-9][a-z0-9-]*$/;
const usage =
  'Usage: pnpm habena:init --name "My App" --scope @myapp\n' +
  "  --name   project name, such as My App\n" +
  "  --scope  package scope, matching ^@[a-z0-9][a-z0-9-]*$\n";

function fail(message) {
  process.stderr.write(`${message}\n${usage}`);
  process.exit(2);
}

async function listFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

function slugify(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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

// One pass, longest placeholder first, so new values are never rescanned.
const replacements = new Map([
  [placeholders.scope, scope],
  [placeholders.name, name],
  [placeholders.scope.slice(1), scope.slice(1)],
]);
const placeholderPattern = new RegExp(
  [...replacements.keys()]
    .map((key) => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|"),
  "g",
);
const candidates = [
  ...(await listFiles(join(root, ".rulesync"))),
  join(root, ".claude/settings.json"),
  ...(await listFiles(join(root, "tooling/rulesync"))),
  ...(await listFiles(join(root, "tooling/agent-hooks"))),
];
const changed = [];
for (const path of candidates) {
  const before = await readFile(path, "utf8");
  const after = before.replace(placeholderPattern, (match) =>
    replacements.get(match),
  );
  if (after === before) continue;
  const config = await prettier.resolveConfig(path);
  const formatted = await prettier.format(after, { ...config, filepath: path });
  await writeFile(path, formatted);
  changed.push(relative(root, path).split("\\").join("/"));
}

const packagePath = join(root, "package.json");
const manifest = JSON.parse(await readFile(packagePath, "utf8"));
const packageName = slugify(name) || scope.slice(1);
// Rename only the template's own package, never an adopting project's.
if (manifest.name === "habena") {
  manifest.name = packageName;
  await writeFile(packagePath, `${JSON.stringify(manifest, null, 2)}\n`);
  changed.push("package.json");
}

const record = { initialized: true, name, scope };
await writeFile(placeholdersPath, `${JSON.stringify(record, null, 2)}\n`);
changed.push("tooling/habena/placeholders.json");

process.stdout.write(
  `Replaced "${placeholders.name}" with "${name}" and "${placeholders.scope}" with "${scope}".\n` +
    `Changed ${changed.length} file(s):\n${changed.map((path) => `  ${path}\n`).join("")}` +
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
