import { spawn } from "node:child_process";
import { constants } from "node:fs";
import {
  copyFile,
  lstat,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  readlink,
  realpath,
  rm,
  rmdir,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import {
  basename,
  dirname,
  isAbsolute,
  join,
  relative,
  resolve,
  win32,
} from "node:path";
import { fileURLToPath } from "node:url";
import { parse, stringify } from "smol-toml";
import { parse as parseYaml, parseDocument as parseYamlDocument } from "yaml";

const defaultContractPath = fileURLToPath(
  new URL("./contract.json", import.meta.url),
);
const defaultRepositoryRoot = fileURLToPath(new URL("../..", import.meta.url));
const canonicalSourcePaths = Object.freeze(["rulesync.jsonc", ".rulesync"]);
const codexConfigRelativePath = ".codex/config.toml";
const claudeSettingsRelativePath = ".claude/settings.json";
const rulesyncVersion = "16.10.0";
const rulesyncEntryUrl = import.meta.resolve("rulesync");
const rulesyncCliPath = fileURLToPath(
  new URL("./cli/index.js", rulesyncEntryUrl),
);
const offlineGuardStateKey = "habena.rulesync.offline-guard";
const offlineGuardScript = String.raw`
import childProcess from "node:child_process";
import dgram from "node:dgram";
import dns from "node:dns";
import dnsPromises from "node:dns/promises";
import http from "node:http";
import http2 from "node:http2";
import https from "node:https";
import net from "node:net";
import { syncBuiltinESMExports } from "node:module";
import tls from "node:tls";

const attempts = [];
const guards = new WeakMap();
const createGuard = (label) => {
  const guard = function blockedOfflineCapability() {
    attempts.push(label);
    const error = new Error("RuleSync structural validation blocked " + label);
    error.code = "RULESYNC_OFFLINE_GUARD";
    throw error;
  };
  guards.set(guard, label);
  return guard;
};
const install = (object, key, label) => {
  const guard = createGuard(label);
  try {
    object[key] = guard;
  } catch {
    Object.defineProperty(object, key, {
      configurable: true,
      value: guard,
      writable: true,
    });
  }
};

install(globalThis, "fetch", "global.fetch");
install(globalThis, "WebSocket", "global.WebSocket");
install(globalThis, "EventSource", "global.EventSource");
for (const [name, module] of [["http", http], ["https", https]]) {
  for (const method of ["get", "request", "createServer"]) {
    install(module, method, name + "." + method);
  }
}
for (const method of ["connect", "createServer", "createSecureServer"]) {
  install(http2, method, "http2." + method);
}

const dnsMethods = [
  "lookup",
  "lookupService",
  "resolve",
  "resolve4",
  "resolve6",
  "resolveAny",
  "resolveCaa",
  "resolveCname",
  "resolveMx",
  "resolveNaptr",
  "resolveNs",
  "resolvePtr",
  "resolveSoa",
  "resolveSrv",
  "resolveTlsa",
  "resolveTxt",
  "reverse",
];
for (const method of dnsMethods) {
  if (typeof dns[method] === "function") {
    install(dns, method, "dns." + method);
  }
  if (typeof dnsPromises[method] === "function") {
    install(dnsPromises, method, "dnsPromises." + method);
  }
  if (typeof dns.Resolver?.prototype?.[method] === "function") {
    install(dns.Resolver.prototype, method, "dns.Resolver." + method);
  }
  if (typeof dnsPromises.Resolver?.prototype?.[method] === "function") {
    install(
      dnsPromises.Resolver.prototype,
      method,
      "dnsPromises.Resolver." + method,
    );
  }
}

for (const method of ["connect", "createConnection", "createServer"]) {
  install(net, method, "net." + method);
}
install(net.Socket.prototype, "connect", "net.Socket.connect");
install(net.Server.prototype, "listen", "net.Server.listen");
for (const method of ["connect", "createServer"]) {
  install(tls, method, "tls." + method);
}
install(tls.TLSSocket.prototype, "connect", "tls.TLSSocket.connect");
install(tls.Server.prototype, "listen", "tls.Server.listen");
install(dgram, "createSocket", "dgram.createSocket");
for (const method of ["bind", "connect", "send"]) {
  install(dgram.Socket.prototype, method, "dgram.Socket." + method);
}
for (const method of [
  "exec",
  "execFile",
  "execFileSync",
  "execSync",
  "fork",
  "spawn",
  "spawnSync",
]) {
  install(childProcess, method, "childProcess." + method);
}
install(
  childProcess.ChildProcess.prototype,
  "spawn",
  "childProcess.ChildProcess.spawn",
);

syncBuiltinESMExports();
const state = Object.freeze({
  acknowledgeSelfTest() {
    attempts.length = 0;
  },
  describe(value) {
    return guards.get(value);
  },
  snapshot() {
    return [...attempts];
  },
});
Object.defineProperty(globalThis, Symbol.for(${JSON.stringify(offlineGuardStateKey)}), {
  configurable: false,
  enumerable: false,
  value: state,
  writable: false,
});
process.prependListener("exit", () => {
  if (attempts.length > 0) {
    process.exitCode = 86;
  }
});
`;
const offlineGuardImportUrl = `data:text/javascript;base64,${Buffer.from(
  offlineGuardScript,
).toString("base64")}`;
const generatedFeatureNames = Object.freeze([
  "rules",
  "mcp",
  "skills",
  "subagents",
  "hooks",
]);
const expectedContract = {
  targets: ["claudecode", "codexcli"],
  features: ["rules", "mcp", "skills", "subagents", "hooks"],
  sharedSkills: [],
  claudeOnlySkills: [],
  mcpServers: {
    figma: { url: "https://mcp.figma.com/mcp" },
    "rsc-brain": { url: "http://localhost:8090/mcp" },
    higgsfield: { url: "https://mcp.higgsfield.ai/mcp" },
    "mobile-mcp": {
      command: "npx",
      args: ["-y", "@mobilenext/mobile-mcp@latest"],
    },
  },
  managedFiles: [
    "AGENTS.md",
    "CLAUDE.md",
    ".mcp.json",
    ".codex/config.toml",
    ".claude/rules/agent-config.md",
    ".claude/rules/api.md",
    ".claude/rules/code-style.md",
    ".claude/rules/forms.md",
    ".claude/rules/mcp.md",
    ".claude/rules/product.md",
    ".claude/rules/structure.md",
    ".claude/rules/tech.md",
    ".claude/rules/testing.md",
    ".claude/agents/auditor.md",
    ".codex/agents/auditor.toml",
    ".claude/settings.json",
    ".codex/hooks.json",
  ],
  managedNamespaces: {
    ".codex/config.toml": ["mcp_servers"],
  },
  managedSkillPrefixes: {
    ".agents/skills": ["harness-"],
    ".claude/skills": ["harness-"],
  },
  managedSkillNames: {
    ".agents/skills": [],
    ".claude/skills": [],
  },
  supportingFiles: [],
  rootSyntaxMarkers: {
    claudecode: [],
    codexcli: [],
  },
  workflowSemanticMarkers: [],
  preservedPaths: [
    ".claude/settings.local.json",
    "apps",
    "packages",
    "rulesync.local.jsonc",
    ".rulesync/rules/*.local.md",
  ],
};
const trustedRunnerFailures = new WeakSet();

function trustRunnerFailure(error) {
  trustedRunnerFailures.add(error);
  return error;
}

function invalidContract(contractPath, fieldPath, detail) {
  const fieldDetail = `${fieldPath}: ${detail}`;
  const error = new Error(
    `Invalid RuleSync contract at ${contractPath}: ${fieldDetail}`,
  );
  error.name = "ContractValidationError";
  error.kind = "invalid-contract";
  error.path = contractPath;
  error.detail = fieldDetail;
  return trustRunnerFailure(error);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function assertRecord(value, contractPath, fieldPath) {
  if (!isRecord(value)) {
    throw invalidContract(contractPath, fieldPath, "expected an object");
  }

  return value;
}

function assertExactKeys(value, expectedKeys, contractPath, fieldPath) {
  const actualKeys = Object.keys(value);
  for (const key of actualKeys) {
    if (!expectedKeys.includes(key)) {
      throw invalidContract(
        contractPath,
        `${fieldPath}.${key}`,
        "unexpected contract entry",
      );
    }
  }

  for (const key of expectedKeys) {
    if (!Object.hasOwn(value, key)) {
      throw invalidContract(
        contractPath,
        `${fieldPath}.${key}`,
        "required contract entry is missing",
      );
    }
  }
}

function assertSafeRelativePath(
  value,
  contractPath,
  fieldPath,
  { allowGlob = false } = {},
) {
  const unsafeSegment = value
    .split("/")
    .some((segment) => segment === "" || segment === "." || segment === "..");
  const hasGlob = /[*?[\]]/u.test(value);

  if (
    value.length === 0 ||
    value !== value.trim() ||
    value.includes("\0") ||
    value.includes("\\") ||
    isAbsolute(value) ||
    win32.isAbsolute(value) ||
    unsafeSegment ||
    (!allowGlob && hasGlob)
  ) {
    throw invalidContract(
      contractPath,
      fieldPath,
      `unsafe relative path ${JSON.stringify(value)}`,
    );
  }
}

function assertExactStringArray(
  value,
  expected,
  contractPath,
  fieldPath,
  { paths = false, allowGlob = false } = {},
) {
  if (!Array.isArray(value)) {
    throw invalidContract(contractPath, fieldPath, "expected an array");
  }

  const seen = new Set();
  for (const [index, item] of value.entries()) {
    if (typeof item !== "string") {
      throw invalidContract(
        contractPath,
        `${fieldPath}[${index}]`,
        "expected a string",
      );
    }
    if (seen.has(item)) {
      throw invalidContract(
        contractPath,
        fieldPath,
        `duplicate entry ${JSON.stringify(item)}`,
      );
    }
    seen.add(item);

    if (paths) {
      assertSafeRelativePath(item, contractPath, `${fieldPath}[${index}]`, {
        allowGlob,
      });
    }
  }

  if (value.length !== expected.length) {
    throw invalidContract(
      contractPath,
      fieldPath,
      `expected exactly ${expected.length} entries but received ${value.length}`,
    );
  }

  for (const [index, expectedItem] of expected.entries()) {
    if (value[index] !== expectedItem) {
      throw invalidContract(
        contractPath,
        `${fieldPath}[${index}]`,
        `expected ${JSON.stringify(expectedItem)} but received ${JSON.stringify(value[index])}`,
      );
    }
  }
}

function assertExactStringRecord(
  value,
  expected,
  contractPath,
  fieldPath,
  options,
) {
  const record = assertRecord(value, contractPath, fieldPath);
  const expectedKeys = Object.keys(expected);
  assertExactKeys(record, expectedKeys, contractPath, fieldPath);

  for (const key of expectedKeys) {
    if (options?.pathKeys) {
      assertSafeRelativePath(key, contractPath, `${fieldPath}.${key}`);
    }
    assertExactStringArray(
      record[key],
      expected[key],
      contractPath,
      `${fieldPath}.${key}`,
      options?.valueOptions,
    );
  }
}

function validateMcpServers(value, contractPath) {
  const fieldPath = "$.mcpServers";
  const servers = assertRecord(value, contractPath, fieldPath);
  const expectedNames = Object.keys(expectedContract.mcpServers);
  assertExactKeys(servers, expectedNames, contractPath, fieldPath);

  for (const name of expectedNames) {
    const serverPath = `${fieldPath}.${name}`;
    const server = assertRecord(servers[name], contractPath, serverPath);
    const expectedServer = expectedContract.mcpServers[name];
    const expectedKeys = Object.keys(expectedServer);
    assertExactKeys(server, expectedKeys, contractPath, serverPath);

    for (const key of expectedKeys) {
      const expectedValue = expectedServer[key];
      const valuePath = `${serverPath}.${key}`;
      if (Array.isArray(expectedValue)) {
        assertExactStringArray(
          server[key],
          expectedValue,
          contractPath,
          valuePath,
        );
      } else if (typeof server[key] !== "string") {
        throw invalidContract(contractPath, valuePath, "expected a string");
      } else if (server[key] !== expectedValue) {
        throw invalidContract(
          contractPath,
          valuePath,
          `expected ${JSON.stringify(expectedValue)} but received ${JSON.stringify(server[key])}`,
        );
      }
    }
  }
}

function validateContract(value, contractPath) {
  const contract = assertRecord(value, contractPath, "$");
  const expectedKeys = Object.keys(expectedContract);
  assertExactKeys(contract, expectedKeys, contractPath, "$");

  assertExactStringArray(
    contract.targets,
    expectedContract.targets,
    contractPath,
    "$.targets",
  );
  assertExactStringArray(
    contract.features,
    expectedContract.features,
    contractPath,
    "$.features",
  );
  assertExactStringArray(
    contract.sharedSkills,
    expectedContract.sharedSkills,
    contractPath,
    "$.sharedSkills",
  );
  assertExactStringArray(
    contract.claudeOnlySkills,
    expectedContract.claudeOnlySkills,
    contractPath,
    "$.claudeOnlySkills",
  );
  validateMcpServers(contract.mcpServers, contractPath);
  assertExactStringArray(
    contract.managedFiles,
    expectedContract.managedFiles,
    contractPath,
    "$.managedFiles",
    { paths: true },
  );
  assertExactStringRecord(
    contract.managedNamespaces,
    expectedContract.managedNamespaces,
    contractPath,
    "$.managedNamespaces",
    { pathKeys: true },
  );
  assertExactStringRecord(
    contract.managedSkillPrefixes,
    expectedContract.managedSkillPrefixes,
    contractPath,
    "$.managedSkillPrefixes",
    { pathKeys: true },
  );
  assertExactStringRecord(
    contract.managedSkillNames,
    expectedContract.managedSkillNames,
    contractPath,
    "$.managedSkillNames",
    { pathKeys: true },
  );
  assertExactStringArray(
    contract.supportingFiles,
    expectedContract.supportingFiles,
    contractPath,
    "$.supportingFiles",
    { paths: true },
  );
  assertExactStringRecord(
    contract.rootSyntaxMarkers,
    expectedContract.rootSyntaxMarkers,
    contractPath,
    "$.rootSyntaxMarkers",
  );
  assertExactStringArray(
    contract.workflowSemanticMarkers,
    expectedContract.workflowSemanticMarkers,
    contractPath,
    "$.workflowSemanticMarkers",
  );
  assertExactStringArray(
    contract.preservedPaths,
    expectedContract.preservedPaths,
    contractPath,
    "$.preservedPaths",
    { allowGlob: true, paths: true },
  );

  return contract;
}

function deepFreeze(value) {
  if (Array.isArray(value)) {
    for (const item of value) {
      deepFreeze(item);
    }
  } else if (isRecord(value)) {
    for (const item of Object.values(value)) {
      deepFreeze(item);
    }
  }

  return Object.freeze(value);
}

async function loadManagedContract(contractPath = defaultContractPath) {
  if (typeof contractPath !== "string") {
    throw invalidContract(
      "<contract>",
      "$",
      "contract path must be a filesystem path string",
    );
  }

  let source;
  try {
    source = await readFile(contractPath, "utf8");
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidContract(
      contractPath,
      "$",
      `unable to read contract: ${detail}`,
    );
  }

  let parsed;
  try {
    parsed = JSON.parse(source);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidContract(contractPath, "$", `invalid JSON: ${detail}`);
  }

  return deepFreeze(validateContract(parsed, contractPath));
}

function invalidRunnerPath(path, detail) {
  const error = new Error(
    `Invalid RuleSync path ${JSON.stringify(path)}: ${detail}`,
  );
  error.name = "RuleSyncPathError";
  error.kind = "invalid-contract";
  error.path = path;
  error.detail = detail;
  return trustRunnerFailure(error);
}

function invalidOutput(path, detail) {
  const error = new Error(
    `Invalid RuleSync output at ${JSON.stringify(path)}: ${detail}`,
  );
  error.name = "RuleSyncOutputError";
  error.kind = "invalid-output";
  error.path = path;
  error.detail = detail;
  return trustRunnerFailure(error);
}

function isRunnerFailure(error) {
  return (
    error instanceof Error &&
    typeof error.kind === "string" &&
    typeof error.path === "string" &&
    typeof error.detail === "string"
  );
}

function isPathWithinRoot(root, candidate) {
  const relativePath = relative(root, candidate);
  return (
    relativePath === "" ||
    (!isAbsolute(relativePath) &&
      relativePath !== ".." &&
      !relativePath.startsWith(`..\\`) &&
      !relativePath.startsWith("../"))
  );
}

function assertRunnerRelativePath(path, purpose) {
  if (typeof path !== "string") {
    throw invalidRunnerPath(
      "<non-string>",
      `${purpose} must be a relative filesystem path string`,
    );
  }

  const segments = path.split("/");
  if (
    path.length === 0 ||
    path !== path.trim() ||
    path.includes("\0") ||
    path.includes("\\") ||
    isAbsolute(path) ||
    win32.isAbsolute(path)
  ) {
    throw invalidRunnerPath(
      path,
      `${purpose} must be a relative path within its permitted root`,
    );
  }
  if (
    segments.some(
      (segment) => segment === "" || segment === "." || segment === "..",
    )
  ) {
    throw invalidRunnerPath(
      path,
      `${purpose} contains parent traversal or an empty segment and could resolve outside its permitted root`,
    );
  }
}

function resolveContainedPath(root, relativePath, purpose = "path") {
  if (typeof root !== "string" || !isAbsolute(root)) {
    throw invalidRunnerPath(
      typeof root === "string" ? root : "<root>",
      `${purpose} root must be an absolute path`,
    );
  }
  assertRunnerRelativePath(relativePath, purpose);

  const candidate = resolve(root, relativePath);
  if (!isPathWithinRoot(root, candidate) || candidate === root) {
    throw invalidRunnerPath(
      relativePath,
      `${purpose} resolves outside its permitted root ${root}`,
    );
  }

  return candidate;
}

async function readPathStats(path, failurePath, detail) {
  try {
    return await lstat(path);
  } catch (error) {
    if (isRunnerFailure(error)) {
      throw error;
    }
    const errorDetail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(failurePath, `${detail}: ${errorDetail}`);
  }
}

async function resolveRepositoryRoot(repositoryRoot = defaultRepositoryRoot) {
  if (typeof repositoryRoot !== "string") {
    throw invalidRunnerPath(
      "<repository-root>",
      "repository root must be a filesystem path string",
    );
  }

  const requestedRoot = resolve(repositoryRoot);
  const requestedStats = await readPathStats(
    requestedRoot,
    repositoryRoot,
    "unable to inspect repository root",
  );
  if (!requestedStats.isDirectory() && !requestedStats.isSymbolicLink()) {
    throw invalidRunnerPath(
      repositoryRoot,
      "repository root is not a directory",
    );
  }

  let resolvedRoot;
  try {
    resolvedRoot = await realpath(requestedRoot);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      repositoryRoot,
      `unable to resolve repository root: ${detail}`,
    );
  }

  const resolvedStats = await readPathStats(
    resolvedRoot,
    repositoryRoot,
    "unable to inspect resolved repository root",
  );
  if (!resolvedStats.isDirectory()) {
    throw invalidRunnerPath(
      repositoryRoot,
      "repository root is not a directory",
    );
  }

  const packagePath = resolveContainedPath(
    resolvedRoot,
    "package.json",
    "repository marker",
  );
  let packageStats;
  try {
    packageStats = await lstat(packagePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      repositoryRoot,
      `repository root must contain package.json: ${detail}`,
    );
  }
  if (packageStats.isSymbolicLink() || !packageStats.isFile()) {
    throw invalidRunnerPath(
      repositoryRoot,
      "repository root must contain a regular package.json file",
    );
  }

  return resolvedRoot;
}

function validateCanonicalSourcePaths(sourcePaths) {
  if (!Array.isArray(sourcePaths)) {
    throw invalidRunnerPath(
      "<canonical-source-paths>",
      "canonical source paths must be an array",
    );
  }

  const seen = new Set();
  for (const sourcePath of sourcePaths) {
    assertRunnerRelativePath(sourcePath, "canonical source path");
    if (!canonicalSourcePaths.includes(sourcePath)) {
      throw invalidRunnerPath(
        sourcePath,
        "canonical source path is unexpected; only rulesync.jsonc and .rulesync are permitted",
      );
    }
    if (seen.has(sourcePath)) {
      throw invalidRunnerPath(
        sourcePath,
        "canonical source path is duplicated",
      );
    }
    seen.add(sourcePath);
  }

  for (const expectedPath of canonicalSourcePaths) {
    if (!seen.has(expectedPath)) {
      throw invalidRunnerPath(
        "<canonical-source-paths>",
        `canonical source path ${expectedPath} is required`,
      );
    }
  }

  return Object.freeze([...sourcePaths]);
}

function isLocalCanonicalOverride(relativePath) {
  return (
    relativePath.startsWith(".rulesync/rules/") &&
    relativePath.toLowerCase().endsWith(".local.md")
  );
}

async function inspectCanonicalEntry(
  repositoryRoot,
  relativePath,
  canonicalFiles,
) {
  const sourcePath = resolveContainedPath(
    repositoryRoot,
    relativePath,
    "canonical source path",
  );
  const stats = await readPathStats(
    sourcePath,
    relativePath,
    "unable to inspect canonical source",
  );

  if (stats.isSymbolicLink()) {
    let resolvedTarget;
    try {
      resolvedTarget = await realpath(sourcePath);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(
        relativePath,
        `unexpected symlink in canonical input cannot be resolved: ${detail}`,
      );
    }

    if (!isPathWithinRoot(repositoryRoot, resolvedTarget)) {
      throw invalidRunnerPath(
        relativePath,
        `canonical source symlink resolves outside permitted repository root: ${resolvedTarget}`,
      );
    }
    throw invalidRunnerPath(
      relativePath,
      "unexpected symlink in canonical input",
    );
  }

  if (stats.isDirectory()) {
    let entries;
    try {
      entries = await readdir(sourcePath);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(
        relativePath,
        `unable to read canonical source directory: ${detail}`,
      );
    }
    entries.sort();
    for (const entry of entries) {
      const childRelativePath = `${relativePath}/${entry}`;
      if (!isLocalCanonicalOverride(childRelativePath)) {
        await inspectCanonicalEntry(
          repositoryRoot,
          childRelativePath,
          canonicalFiles,
        );
      }
    }
    return;
  }

  if (!stats.isFile()) {
    throw invalidRunnerPath(
      relativePath,
      "canonical source must be a regular file or directory",
    );
  }

  let resolvedSource;
  try {
    resolvedSource = await realpath(sourcePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      relativePath,
      `unable to resolve canonical source: ${detail}`,
    );
  }
  if (!isPathWithinRoot(repositoryRoot, resolvedSource)) {
    throw invalidRunnerPath(
      relativePath,
      `canonical source resolves outside permitted repository root: ${resolvedSource}`,
    );
  }

  canonicalFiles.push({ relativePath, sourcePath: resolvedSource });
}

async function collectCanonicalFiles(repositoryRoot, sourcePaths) {
  const canonicalFiles = [];
  for (const sourcePath of sourcePaths) {
    await inspectCanonicalEntry(repositoryRoot, sourcePath, canonicalFiles);
  }
  return canonicalFiles;
}

async function resolveTemporaryParent(temporaryParent) {
  if (typeof temporaryParent !== "string") {
    throw invalidRunnerPath(
      "<temporary-parent>",
      "temporary parent must be a filesystem path string",
    );
  }

  let resolvedParent;
  try {
    resolvedParent = await realpath(resolve(temporaryParent));
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      temporaryParent,
      `unable to resolve temporary parent: ${detail}`,
    );
  }
  const stats = await readPathStats(
    resolvedParent,
    temporaryParent,
    "unable to inspect temporary parent",
  );
  if (!stats.isDirectory()) {
    throw invalidRunnerPath(
      temporaryParent,
      "temporary parent is not a directory",
    );
  }
  return resolvedParent;
}

function assertTemporaryParentOutsideRepository(
  repositoryRoot,
  resolvedTemporaryParent,
  requestedTemporaryParent,
) {
  if (isPathWithinRoot(repositoryRoot, resolvedTemporaryParent)) {
    throw invalidRunnerPath(
      requestedTemporaryParent,
      `temporary parent resolves inside repository root ${repositoryRoot}: ${resolvedTemporaryParent}`,
    );
  }
}

function createInputCleanup(inputRoot, temporaryParent) {
  let cleaned = false;

  return async function cleanup() {
    if (cleaned) {
      return;
    }
    if (
      !isPathWithinRoot(temporaryParent, inputRoot) ||
      dirname(inputRoot) !== temporaryParent ||
      !basename(inputRoot).startsWith("habena-rulesync-input-")
    ) {
      throw invalidRunnerPath(
        inputRoot,
        "refusing to clean a path not owned by the isolated input builder",
      );
    }

    let stats;
    try {
      stats = await lstat(inputRoot);
    } catch (error) {
      if (error && typeof error === "object" && error.code === "ENOENT") {
        cleaned = true;
        return;
      }
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(
        inputRoot,
        `unable to inspect isolated input before cleanup: ${detail}`,
      );
    }
    if (stats.isSymbolicLink() || !stats.isDirectory()) {
      throw invalidRunnerPath(
        inputRoot,
        "refusing to clean an isolated input root replaced by an unexpected path",
      );
    }

    try {
      await rm(inputRoot, { recursive: true });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(
        inputRoot,
        `unable to clean isolated input root: ${detail}`,
      );
    }
    cleaned = true;
  };
}

async function copyCanonicalFiles(canonicalFiles, inputRoot) {
  for (const { relativePath, sourcePath } of canonicalFiles) {
    const destinationPath = resolveContainedPath(
      inputRoot,
      relativePath,
      "canonical input destination",
    );
    const destinationParent = dirname(destinationPath);
    try {
      await mkdir(destinationParent, { recursive: true });

      const resolvedDestinationParent = await realpath(destinationParent);
      if (!isPathWithinRoot(inputRoot, resolvedDestinationParent)) {
        throw invalidRunnerPath(
          relativePath,
          `canonical input destination resolves outside runner-created temporary root: ${resolvedDestinationParent}`,
        );
      }

      await copyFile(sourcePath, destinationPath, constants.COPYFILE_EXCL);
      const copiedPath = await realpath(destinationPath);
      if (!isPathWithinRoot(inputRoot, copiedPath)) {
        throw invalidRunnerPath(
          relativePath,
          `canonical input destination resolves outside runner-created temporary root: ${copiedPath}`,
        );
      }
    } catch (error) {
      if (isRunnerFailure(error)) {
        throw error;
      }
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(
        relativePath,
        `unable to copy canonical source into isolated input: ${detail}`,
      );
    }
  }
}

async function createIsolatedCanonicalInput({
  repositoryRoot = defaultRepositoryRoot,
  sourcePaths = canonicalSourcePaths,
  temporaryParent = tmpdir(),
} = {}) {
  const validatedSourcePaths = validateCanonicalSourcePaths(sourcePaths);
  const resolvedRepositoryRoot = await resolveRepositoryRoot(repositoryRoot);
  const canonicalFiles = await collectCanonicalFiles(
    resolvedRepositoryRoot,
    validatedSourcePaths,
  );
  const resolvedTemporaryParent = await resolveTemporaryParent(temporaryParent);
  assertTemporaryParentOutsideRepository(
    resolvedRepositoryRoot,
    resolvedTemporaryParent,
    temporaryParent,
  );
  let inputRoot;
  try {
    inputRoot = await mkdtemp(
      join(resolvedTemporaryParent, "habena-rulesync-input-"),
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      resolvedTemporaryParent,
      `unable to create isolated input root: ${detail}`,
    );
  }
  const cleanup = createInputCleanup(inputRoot, resolvedTemporaryParent);

  try {
    await copyCanonicalFiles(canonicalFiles, inputRoot);
  } catch (error) {
    try {
      await cleanup();
    } catch (cleanupError) {
      const detail =
        cleanupError instanceof Error
          ? cleanupError.message
          : String(cleanupError);
      throw invalidRunnerPath(
        inputRoot,
        `isolated input creation failed and cleanup also failed: ${detail}`,
      );
    }
    throw error;
  }

  return Object.freeze({
    cleanup,
    configPath: resolveContainedPath(
      inputRoot,
      "rulesync.jsonc",
      "canonical input destination",
    ),
    inputRoot,
    repositoryRoot: resolvedRepositoryRoot,
  });
}

function describeTomlParseError(error) {
  const summary =
    error instanceof Error
      ? (error.message.split(/\r?\n/, 1)[0] ?? error.name)
      : String(error);
  const hasLocation =
    error !== null &&
    typeof error === "object" &&
    Number.isInteger(error.line) &&
    Number.isInteger(error.column);
  const location = hasLocation
    ? ` at line ${error.line}, column ${error.column}`
    : "";
  return `invalid TOML${location}: ${summary}`;
}

async function serializePreservedCodexConfig(repositoryRoot) {
  const inputPath = resolveContainedPath(
    repositoryRoot,
    codexConfigRelativePath,
    "Codex configuration input",
  );
  let inputStats;
  try {
    inputStats = await lstat(inputPath);
  } catch (error) {
    // A fresh repository has no Codex configuration yet: preserve nothing.
    if (error && typeof error === "object" && error.code === "ENOENT") {
      return "";
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      codexConfigRelativePath,
      `unable to read Codex configuration: ${detail}`,
    );
  }
  if (inputStats.isSymbolicLink() || !inputStats.isFile()) {
    throw invalidOutput(
      codexConfigRelativePath,
      "Codex configuration must be a regular file inside the repository",
    );
  }

  let resolvedInputPath;
  try {
    resolvedInputPath = await realpath(inputPath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      codexConfigRelativePath,
      `unable to resolve Codex configuration: ${detail}`,
    );
  }
  if (!isPathWithinRoot(repositoryRoot, resolvedInputPath)) {
    throw invalidOutput(
      codexConfigRelativePath,
      `Codex configuration resolves outside repository root ${repositoryRoot}`,
    );
  }

  let source;
  try {
    source = await readFile(resolvedInputPath, "utf8");
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      codexConfigRelativePath,
      `unable to read Codex configuration: ${detail}`,
    );
  }

  let parsed;
  try {
    parsed = parse(source, { integersAsBigInt: true });
  } catch (error) {
    throw invalidOutput(codexConfigRelativePath, describeTomlParseError(error));
  }

  delete parsed.mcp_servers;
  try {
    // Re-serialization intentionally normalizes comments and formatting while preserving TOML value types.
    return stringify(parsed, { numbersAsFloat: true });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      codexConfigRelativePath,
      `unable to serialize preserved Codex configuration: ${detail}`,
    );
  }
}

async function resolveStagedRoot(stagedRoot, repositoryRoot) {
  if (typeof stagedRoot !== "string" || !isAbsolute(stagedRoot)) {
    throw invalidRunnerPath(
      typeof stagedRoot === "string" ? stagedRoot : "<staged-root>",
      "staged root must be an absolute filesystem path",
    );
  }

  let stats;
  try {
    stats = await lstat(stagedRoot);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      stagedRoot,
      `unable to inspect staged root: ${detail}`,
    );
  }
  if (stats.isSymbolicLink() || !stats.isDirectory()) {
    throw invalidRunnerPath(
      stagedRoot,
      "staged root must be a regular approved directory",
    );
  }

  let resolvedStagedRoot;
  try {
    resolvedStagedRoot = await realpath(stagedRoot);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      stagedRoot,
      `unable to resolve staged root: ${detail}`,
    );
  }
  if (
    isPathWithinRoot(repositoryRoot, resolvedStagedRoot) ||
    isPathWithinRoot(resolvedStagedRoot, repositoryRoot)
  ) {
    throw invalidRunnerPath(
      stagedRoot,
      `staged root must not overlap repository root ${repositoryRoot}`,
    );
  }
  return resolvedStagedRoot;
}

function resolveStagedOutputPath(stagedRoot, stagedOutputPath, repositoryRoot) {
  if (typeof stagedOutputPath !== "string" || !isAbsolute(stagedOutputPath)) {
    throw invalidRunnerPath(
      typeof stagedOutputPath === "string"
        ? stagedOutputPath
        : "<staged-output-path>",
      "staged output path must be an absolute filesystem path",
    );
  }

  const resolvedOutputPath = resolve(stagedOutputPath);
  if (
    resolvedOutputPath === stagedRoot ||
    !isPathWithinRoot(stagedRoot, resolvedOutputPath)
  ) {
    throw invalidRunnerPath(
      stagedOutputPath,
      `staged output resolves outside approved staged root ${stagedRoot}`,
    );
  }
  if (isPathWithinRoot(repositoryRoot, resolvedOutputPath)) {
    throw invalidRunnerPath(
      stagedOutputPath,
      `staged output resolves inside repository root ${repositoryRoot}`,
    );
  }
  return resolvedOutputPath;
}

async function prepareStagedOutputPath(stagedRoot, stagedOutputPath) {
  const outputParent = dirname(stagedOutputPath);
  const parentRelativePath = relative(stagedRoot, outputParent);
  let currentPath = stagedRoot;

  for (const segment of parentRelativePath.split(/[\\/]/).filter(Boolean)) {
    currentPath = join(currentPath, segment);
    let stats;
    try {
      stats = await lstat(currentPath);
    } catch (error) {
      if (error && typeof error === "object" && error.code === "ENOENT") {
        try {
          await mkdir(currentPath);
          stats = await lstat(currentPath);
        } catch (mkdirError) {
          const detail =
            mkdirError instanceof Error
              ? mkdirError.message
              : String(mkdirError);
          throw invalidOutput(
            stagedOutputPath,
            `unable to create staged output directory: ${detail}`,
          );
        }
      } else {
        const detail = error instanceof Error ? error.message : String(error);
        throw invalidOutput(
          stagedOutputPath,
          `unable to inspect staged output directory: ${detail}`,
        );
      }
    }

    if (stats.isSymbolicLink()) {
      throw invalidRunnerPath(
        stagedOutputPath,
        `staged output parent contains an unexpected symlink: ${currentPath}`,
      );
    }
    if (!stats.isDirectory()) {
      throw invalidRunnerPath(
        stagedOutputPath,
        `staged output parent contains a non-directory path: ${currentPath}`,
      );
    }
    let resolvedDirectory;
    try {
      resolvedDirectory = await realpath(currentPath);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        stagedOutputPath,
        `unable to resolve staged output directory: ${detail}`,
      );
    }
    if (!isPathWithinRoot(stagedRoot, resolvedDirectory)) {
      throw invalidRunnerPath(
        stagedOutputPath,
        `staged output parent resolves outside approved staged root: ${resolvedDirectory}`,
      );
    }
  }

  try {
    const stats = await lstat(stagedOutputPath);
    if (stats.isSymbolicLink() || !stats.isFile()) {
      throw invalidRunnerPath(
        stagedOutputPath,
        "staged output destination must be a regular file when it already exists",
      );
    }
    const resolvedExistingOutput = await realpath(stagedOutputPath);
    if (!isPathWithinRoot(stagedRoot, resolvedExistingOutput)) {
      throw invalidRunnerPath(
        stagedOutputPath,
        `staged output resolves outside approved staged root: ${resolvedExistingOutput}`,
      );
    }
  } catch (error) {
    if (isRunnerFailure(error)) {
      throw error;
    }
    if (!error || typeof error !== "object" || error.code !== "ENOENT") {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        stagedOutputPath,
        `unable to inspect staged output destination: ${detail}`,
      );
    }
  }
}

async function createCodexStagedSeed({
  repositoryRoot = defaultRepositoryRoot,
  stagedOutputPath,
  stagedRoot,
} = {}) {
  const resolvedRepositoryRoot = await resolveRepositoryRoot(repositoryRoot);
  const serializedConfig = await serializePreservedCodexConfig(
    resolvedRepositoryRoot,
  );
  const resolvedStagedRoot = await resolveStagedRoot(
    stagedRoot,
    resolvedRepositoryRoot,
  );
  const resolvedOutputPath = resolveStagedOutputPath(
    resolvedStagedRoot,
    stagedOutputPath,
    resolvedRepositoryRoot,
  );
  await prepareStagedOutputPath(resolvedStagedRoot, resolvedOutputPath);

  try {
    await rm(resolvedOutputPath, { force: true });
    await writeFile(resolvedOutputPath, serializedConfig, {
      encoding: "utf8",
      flag: "wx",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      stagedOutputPath,
      `unable to write staged Codex configuration: ${detail}`,
    );
  }

  return Object.freeze({ outputPath: resolvedOutputPath });
}

// RuleSync writes only the `hooks` key of .claude/settings.json and keeps the
// other keys of the file that it finds. Seed the staged copy from the
// repository, so that keys such as `permissions` survive promotion.
async function createClaudeSettingsStagedSeed({
  repositoryRoot = defaultRepositoryRoot,
  stagedRoot,
} = {}) {
  const resolvedRepositoryRoot = await resolveRepositoryRoot(repositoryRoot);
  const resolvedStagedRoot = await resolveStagedRoot(
    stagedRoot,
    resolvedRepositoryRoot,
  );
  const sourcePath = resolveContainedPath(
    resolvedRepositoryRoot,
    claudeSettingsRelativePath,
    "repository Claude settings",
  );
  let source = "{}\n";
  try {
    const stats = await lstat(sourcePath);
    if (stats.isSymbolicLink() || !stats.isFile()) {
      throw invalidOutput(
        claudeSettingsRelativePath,
        "repository Claude settings must be a regular file",
      );
    }
    source = await readFile(sourcePath, "utf8");
  } catch (error) {
    if (!error || typeof error !== "object" || error.code !== "ENOENT") {
      throw error;
    }
  }
  const resolvedOutputPath = resolveStagedOutputPath(
    resolvedStagedRoot,
    join(resolvedStagedRoot, claudeSettingsRelativePath),
    resolvedRepositoryRoot,
  );
  await prepareStagedOutputPath(resolvedStagedRoot, resolvedOutputPath);
  try {
    await rm(resolvedOutputPath, { force: true });
    await writeFile(resolvedOutputPath, source, {
      encoding: "utf8",
      flag: "wx",
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      claudeSettingsRelativePath,
      `unable to write staged Claude settings: ${detail}`,
    );
  }
  return Object.freeze({ outputPath: resolvedOutputPath });
}

function sanitizeDiagnosticText(value, fallback) {
  if (typeof value !== "string" || value.trim().length === 0) {
    return fallback;
  }

  return value
    .replace(/[\u0000-\u001f\u007f-\u009f]/gu, " ")
    .replace(
      /\bbearer\s+(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[^\s,;}\]]+)/giu,
      "Bearer <redacted>",
    )
    .replace(
      /(["']?authorization["']?\s*[:=]\s*)(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|bearer\s+[^\s,;}\]]+|[^\s,;}\]]+)/giu,
      "$1<redacted>",
    )
    .replace(
      /(["']?(?:GITHUB_PAT_TOKEN|bearer|password|secret|token)["']?\s*[:=]\s*)(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|[^\s,;}\]]+)/giu,
      "$1<redacted>",
    )
    .replace(/\s+/gu, " ")
    .trim()
    .slice(0, 1000);
}

function rulesyncDiagnostic({ configContext, detail, item, path, target }) {
  const safeDetail = sanitizeDiagnosticText(
    detail,
    "RuleSync reported an unspecified diagnostic",
  );
  const error = new Error(`RuleSync diagnostic: ${safeDetail}`);
  error.name = "RuleSyncDiagnosticError";
  error.kind = "rulesync-diagnostic";
  error.detail = safeDetail;
  error.item = sanitizeDiagnosticText(item, "selected canonical item");
  error.target = sanitizeDiagnosticText(target, "configured target");
  error.path = sanitizeDiagnosticText(path, "rulesync.jsonc");
  error.configContext = sanitizeDiagnosticText(
    configContext,
    "RuleSync configuration",
  );
  return trustRunnerFailure(error);
}

function malformedRuleSyncOutput(command, detail) {
  return rulesyncDiagnostic({
    configContext: `${command} structured output`,
    detail,
    item: command,
    path: "rulesync.jsonc",
    target: "rulesync",
  });
}

function assertStructuredRecord(value, command, fieldPath) {
  if (!isRecord(value)) {
    throw malformedRuleSyncOutput(
      command,
      `malformed structured output: ${fieldPath} must be an object`,
    );
  }
  return value;
}

function assertStructuredString(value, command, fieldPath) {
  if (typeof value !== "string" || value.length === 0) {
    throw malformedRuleSyncOutput(
      command,
      `malformed structured output: ${fieldPath} must be a non-empty string`,
    );
  }
  return value;
}

function assertNonnegativeInteger(value, command, fieldPath) {
  if (!Number.isInteger(value) || value < 0) {
    throw malformedRuleSyncOutput(
      command,
      `malformed structured output: ${fieldPath} must be a nonnegative integer`,
    );
  }
  return value;
}

function validateStructuredDiagnostic(value, command, index) {
  const fieldPath = `diagnostics[${index}]`;
  const diagnostic = assertStructuredRecord(value, command, fieldPath);
  if (!["error", "warning", "info"].includes(diagnostic.severity)) {
    throw malformedRuleSyncOutput(
      command,
      `malformed structured output: ${fieldPath}.severity is invalid`,
    );
  }

  const code = assertStructuredString(
    diagnostic.code,
    command,
    `${fieldPath}.code`,
  );
  const message = assertStructuredString(
    diagnostic.message,
    command,
    `${fieldPath}.message`,
  );
  const file = assertStructuredString(
    diagnostic.file,
    command,
    `${fieldPath}.file`,
  );
  for (const optionalField of ["configContext", "item", "target"]) {
    if (
      diagnostic[optionalField] !== undefined &&
      typeof diagnostic[optionalField] !== "string"
    ) {
      throw malformedRuleSyncOutput(
        command,
        `malformed structured output: ${fieldPath}.${optionalField} must be a string`,
      );
    }
  }
  for (const optionalField of ["line", "column"]) {
    if (
      diagnostic[optionalField] !== undefined &&
      (!Number.isInteger(diagnostic[optionalField]) ||
        diagnostic[optionalField] < 1)
    ) {
      throw malformedRuleSyncOutput(
        command,
        `malformed structured output: ${fieldPath}.${optionalField} must be a positive integer`,
      );
    }
  }

  return Object.freeze({
    code: sanitizeDiagnosticText(code, "diagnostic/unknown"),
    configContext:
      diagnostic.configContext === undefined
        ? undefined
        : sanitizeDiagnosticText(
            diagnostic.configContext,
            "RuleSync configuration",
          ),
    file: sanitizeDiagnosticText(file, "rulesync.jsonc"),
    item:
      diagnostic.item === undefined
        ? undefined
        : sanitizeDiagnosticText(diagnostic.item, "selected canonical item"),
    message: sanitizeDiagnosticText(
      message,
      "RuleSync reported an unspecified diagnostic",
    ),
    severity: diagnostic.severity,
    target:
      diagnostic.target === undefined
        ? undefined
        : sanitizeDiagnosticText(diagnostic.target, "configured target"),
    ...(diagnostic.line === undefined ? {} : { line: diagnostic.line }),
    ...(diagnostic.column === undefined ? {} : { column: diagnostic.column }),
  });
}

function validateDiagnostics(value, command) {
  if (!Array.isArray(value)) {
    throw malformedRuleSyncOutput(
      command,
      "malformed structured output: diagnostics must be an array",
    );
  }
  return Object.freeze(
    value.map((diagnostic, index) =>
      validateStructuredDiagnostic(diagnostic, command, index),
    ),
  );
}

function diagnosticFailure(diagnostic) {
  const location = [
    diagnostic.line === undefined ? undefined : `line ${diagnostic.line}`,
    diagnostic.column === undefined ? undefined : `column ${diagnostic.column}`,
  ]
    .filter(Boolean)
    .join(", ");
  return rulesyncDiagnostic({
    configContext:
      diagnostic.configContext ??
      `${diagnostic.code}${location.length === 0 ? "" : ` (${location})`}`,
    detail: `RuleSync configuration ${diagnostic.severity} ${diagnostic.code}: ${diagnostic.message}`,
    item: diagnostic.item ?? diagnostic.code,
    path: diagnostic.file,
    target: diagnostic.target ?? "configured target",
  });
}

function validateDoctorData(value) {
  const command = "doctor";
  const data = assertStructuredRecord(value, command, "data");
  const diagnostics = validateDiagnostics(data.diagnostics, command);
  const summary = assertStructuredRecord(data.summary, command, "data.summary");
  const expectedCounts = {
    errors: diagnostics.filter(({ severity }) => severity === "error").length,
    infos: diagnostics.filter(({ severity }) => severity === "info").length,
    warnings: diagnostics.filter(({ severity }) => severity === "warning")
      .length,
  };

  for (const [name, expected] of Object.entries(expectedCounts)) {
    const actual = assertNonnegativeInteger(
      summary[name],
      command,
      `data.summary.${name}`,
    );
    if (actual !== expected) {
      throw malformedRuleSyncOutput(
        command,
        `malformed structured output: data.summary.${name} does not match diagnostics`,
      );
    }
  }

  return diagnostics;
}

function validateSkippedItems(value) {
  const command = "generate";
  if (!Array.isArray(value)) {
    throw malformedRuleSyncOutput(
      command,
      "malformed structured output: data.skipped must be an array",
    );
  }

  return Object.freeze(
    value.map((entry, index) => {
      const fieldPath = `data.skipped[${index}]`;
      const skipped = assertStructuredRecord(entry, command, fieldPath);
      return Object.freeze({
        configContext: assertStructuredString(
          skipped.configContext,
          command,
          `${fieldPath}.configContext`,
        ),
        item: assertStructuredString(
          skipped.item,
          command,
          `${fieldPath}.item`,
        ),
        path: assertStructuredString(
          skipped.path,
          command,
          `${fieldPath}.path`,
        ),
        target: assertStructuredString(
          skipped.target,
          command,
          `${fieldPath}.target`,
        ),
      });
    }),
  );
}

function validateGeneratedFeatures(value) {
  const command = "generate";
  const features = assertStructuredRecord(value, command, "data.features");
  const actualFeatureNames = Object.keys(features);
  if (
    actualFeatureNames.length !== generatedFeatureNames.length ||
    generatedFeatureNames.some((name) => !Object.hasOwn(features, name))
  ) {
    throw malformedRuleSyncOutput(
      command,
      `malformed structured output: data.features must contain exactly ${generatedFeatureNames.join(", ")}`,
    );
  }

  const validated = {};
  for (const featureName of generatedFeatureNames) {
    const fieldPath = `data.features.${featureName}`;
    const feature = assertStructuredRecord(
      features[featureName],
      command,
      fieldPath,
    );
    const count = assertNonnegativeInteger(
      feature.count,
      command,
      `${fieldPath}.count`,
    );
    if (!Array.isArray(feature.paths)) {
      throw malformedRuleSyncOutput(
        command,
        `malformed structured output: ${fieldPath}.paths must be an array`,
      );
    }
    const paths = feature.paths.map((path, index) =>
      assertStructuredString(path, command, `${fieldPath}.paths[${index}]`),
    );
    if (new Set(paths).size !== paths.length) {
      throw malformedRuleSyncOutput(
        command,
        `malformed structured output: ${fieldPath}.paths contains duplicates`,
      );
    }
    if (count !== paths.length) {
      throw malformedRuleSyncOutput(
        command,
        `malformed structured output: ${fieldPath}.count must equal ${fieldPath}.paths.length`,
      );
    }
    validated[featureName] = Object.freeze({ count, paths });
  }
  return Object.freeze(validated);
}

function validateGenerateData(value) {
  const command = "generate";
  const data = assertStructuredRecord(value, command, "data");
  const diagnostics = validateDiagnostics(data.diagnostics, command);
  const features = validateGeneratedFeatures(data.features);
  const skipped = validateSkippedItems(data.skipped);
  const totalFiles = assertNonnegativeInteger(
    data.totalFiles,
    command,
    "data.totalFiles",
  );
  const expectedTotalFiles = generatedFeatureNames.reduce(
    (total, featureName) => total + features[featureName].count,
    0,
  );
  if (totalFiles !== expectedTotalFiles) {
    throw malformedRuleSyncOutput(
      command,
      "malformed structured output: data.totalFiles must equal the sum of feature counts",
    );
  }
  if (typeof data.hasDiff !== "boolean") {
    throw malformedRuleSyncOutput(
      command,
      "malformed structured output: data.hasDiff must be a boolean",
    );
  }
  return Object.freeze({ diagnostics, features, skipped });
}

function parseRuleSyncDocument(command, processResult) {
  const result = assertStructuredRecord(
    processResult,
    command,
    "process result",
  );
  if (!Number.isInteger(result.exitCode)) {
    throw malformedRuleSyncOutput(
      command,
      "malformed process result: exitCode must be an integer",
    );
  }
  if (typeof result.stdout !== "string" || typeof result.stderr !== "string") {
    throw malformedRuleSyncOutput(
      command,
      "malformed process result: stdout and stderr must be strings",
    );
  }
  const stdout = result.stdout.trim();
  const stderr = result.stderr.trim();
  if (stdout.length > 0 && stderr.length > 0) {
    throw malformedRuleSyncOutput(
      command,
      "mixed structured output: RuleSync wrote to both stdout and stderr",
    );
  }
  const rawDocument = stdout.length > 0 ? stdout : stderr;
  if (rawDocument.length === 0) {
    throw malformedRuleSyncOutput(
      command,
      "malformed structured output: RuleSync returned no JSON document",
    );
  }

  let document;
  try {
    document = JSON.parse(rawDocument);
  } catch {
    throw malformedRuleSyncOutput(
      command,
      "malformed structured output: RuleSync returned invalid or multiple JSON documents",
    );
  }
  const root = assertStructuredRecord(document, command, "$document");
  assertStructuredString(root.timestamp, command, "timestamp");
  if (root.command !== command || root.version !== rulesyncVersion) {
    throw malformedRuleSyncOutput(
      command,
      `malformed structured output: expected ${command} from RuleSync ${rulesyncVersion}`,
    );
  }
  if (typeof root.success !== "boolean") {
    throw malformedRuleSyncOutput(
      command,
      "malformed structured output: success must be a boolean",
    );
  }

  if (!root.success) {
    const error = assertStructuredRecord(root.error, command, "error");
    if (error.details !== undefined) {
      const details = assertStructuredRecord(
        error.details,
        command,
        "error.details",
      );
      if (details.diagnostics !== undefined) {
        const diagnostics = validateDiagnostics(details.diagnostics, command);
        const firstFailure = diagnostics.find(({ severity }) =>
          ["error", "warning"].includes(severity),
        );
        if (firstFailure) {
          throw diagnosticFailure(firstFailure);
        }
      }
    }
    throw rulesyncDiagnostic({
      configContext: `${command} ${assertStructuredString(error.code, command, "error.code")}`,
      detail: `RuleSync ${command} failed with ${error.code}`,
      item: command,
      path: "rulesync.jsonc",
      target: "rulesync",
    });
  }

  if (result.exitCode !== 0) {
    throw rulesyncDiagnostic({
      configContext: `${command} process exit`,
      detail: `RuleSync ${command} exited with status ${result.exitCode} despite a success document`,
      item: command,
      path: "rulesync.jsonc",
      target: "rulesync",
    });
  }

  const parsedData =
    command === "doctor"
      ? { diagnostics: validateDoctorData(root.data) }
      : validateGenerateData(root.data);
  const firstFailure = parsedData.diagnostics.find(({ severity }) =>
    ["error", "warning"].includes(severity),
  );
  if (firstFailure) {
    throw diagnosticFailure(firstFailure);
  }
  if (command === "generate" && parsedData.skipped.length > 0) {
    const [skipped] = parsedData.skipped;
    throw rulesyncDiagnostic({
      configContext: skipped.configContext,
      detail: `RuleSync skipped selected item ${skipped.item} for ${skipped.target}`,
      item: skipped.item,
      path: skipped.path,
      target: skipped.target,
    });
  }
  return parsedData;
}

// The JSON CLI suppresses converter warnings, so isolate the public API and normalize its logger output.
const rulesyncGenerateScript = `
import { generate } from ${JSON.stringify(rulesyncEntryUrl)};

const options = JSON.parse(process.argv[1]);
const warnings = [];
const errors = [];
console.log = () => {};
console.warn = (...values) => warnings.push(values.map(String).join(" "));
console.error = (...values) => errors.push(values.map(String).join(" "));

const diagnostic = (severity, message) => {
  const codex = message.includes("[CodexCli");
  const claude = message.includes("Claude Code") || message.includes("[Claude");
  const mcp = /\\bMCP\\b/u.test(message);
  const server = message.match(/MCP server ["']([^"']+)["']/u)?.[1];
  const field = message.match(/(?:Dropping|Skipping)[ ]+["']([^"']+)["']/u)?.[1];
  const target = codex ? "codexcli" : claude ? "claudecode" : "rulesync";
  const item = server ?? (mcp ? "MCP configuration" : "generation");
  const file = mcp ? ".rulesync/mcp.jsonc" : ".rulesync";
  const configContext = server === undefined
    ? "generation conversion"
    : field === undefined
      ? "$.mcpServers." + server
      : "$.mcpServers." + server + "." + field;
  return {
    severity,
    code: "generate/" + severity,
    file,
    item,
    target,
    configContext,
    message,
  };
};

try {
  const result = await generate({ ...options, silent: false, verbose: false });
  const normalizePath = (value) =>
    value.split(String.fromCharCode(92)).join("/");
  const features = {
    rules: {
      count: result.rulesPaths.length,
      paths: result.rulesPaths.map(normalizePath),
    },
    mcp: {
      count: result.mcpPaths.length,
      paths: result.mcpPaths.map(normalizePath),
    },
    skills: {
      count: result.skillsPaths.length,
      paths: result.skillsPaths.map(normalizePath),
    },
    subagents: {
      count: result.subagentsPaths.length,
      paths: result.subagentsPaths.map(normalizePath),
    },
    hooks: {
      count: result.hooksPaths.length,
      paths: result.hooksPaths.map(normalizePath),
    },
  };
  const totalFiles = Object.values(features).reduce(
    (total, feature) => total + feature.count,
    0,
  );
  process.stdout.write(JSON.stringify({
    success: true,
    timestamp: new Date().toISOString(),
    command: "generate",
    version: ${JSON.stringify(rulesyncVersion)},
    data: {
      diagnostics: [
        ...warnings.map((message) => diagnostic("warning", message)),
        ...errors.map((message) => diagnostic("error", message)),
      ],
      features,
      totalFiles,
      hasDiff: result.hasDiff,
      skipped: [],
    },
  }));
} catch (error) {
  process.stdout.write(JSON.stringify({
    success: false,
    timestamp: new Date().toISOString(),
    command: "generate",
    version: ${JSON.stringify(rulesyncVersion)},
    error: {
      code: "GENERATION_FAILED",
      message: error instanceof Error ? error.message : String(error),
    },
  }));
  process.exitCode = 1;
}
`;

function collectChildProcess(child) {
  return new Promise((resolveProcess, rejectProcess) => {
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.once("error", rejectProcess);
    child.once("close", (exitCode) => {
      resolveProcess({ exitCode: exitCode ?? -1, stderr, stdout });
    });
  });
}

async function executeProjectLocalRuleSync({
  command,
  configPath,
  cwd,
  inputRoot,
  outputRoot,
}) {
  const guardedNodeArguments = ["--import", offlineGuardImportUrl];
  const args =
    command === "doctor"
      ? [
          ...guardedNodeArguments,
          rulesyncCliPath,
          "--json",
          "doctor",
          "--strict",
          "--config",
          configPath,
        ]
      : [
          ...guardedNodeArguments,
          "--input-type=module",
          "--eval",
          rulesyncGenerateScript,
          JSON.stringify({
            configPath,
            global: false,
            inputRoot,
            outputRoots: [outputRoot],
          }),
        ];
  const child = spawn(process.execPath, args, {
    cwd,
    env: credentialSafeChildEnvironment(),
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  return collectChildProcess(child);
}

function createOwnedTemporaryCleanup(root, parent, prefix, label) {
  let cleaned = false;
  return async function cleanup() {
    if (cleaned) {
      return;
    }
    if (
      !isPathWithinRoot(parent, root) ||
      dirname(root) !== parent ||
      !basename(root).startsWith(prefix)
    ) {
      throw invalidRunnerPath(
        root,
        `refusing to clean a path not owned by the ${label}`,
      );
    }
    let stats;
    try {
      stats = await lstat(root);
    } catch (error) {
      if (error && typeof error === "object" && error.code === "ENOENT") {
        cleaned = true;
        return;
      }
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(root, `unable to inspect ${label}: ${detail}`);
    }
    if (stats.isSymbolicLink() || !stats.isDirectory()) {
      throw invalidRunnerPath(root, `refusing to clean an invalid ${label}`);
    }
    try {
      await rm(root, { recursive: true });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(root, `unable to clean ${label}: ${detail}`);
    }
    cleaned = true;
  };
}

function targetForArtifact(path) {
  if (
    path === "AGENTS.md" ||
    path.startsWith(".agents/") ||
    path.startsWith(".codex/")
  ) {
    return "codexcli";
  }
  if (
    path === "CLAUDE.md" ||
    path === ".mcp.json" ||
    path.startsWith(".claude/")
  ) {
    return "claudecode";
  }
  return "configured target";
}

async function listRegularFiles(root) {
  const files = [];
  async function visit(directory, relativeDirectory = "") {
    let entries;
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch (error) {
      if (error && typeof error === "object" && error.code === "ENOENT") {
        return;
      }
      throw error;
    }
    entries.sort((left, right) => left.name.localeCompare(right.name));
    for (const entry of entries) {
      const relativePath =
        relativeDirectory.length === 0
          ? entry.name
          : `${relativeDirectory}/${entry.name}`;
      if (entry.isDirectory()) {
        await visit(join(directory, entry.name), relativePath);
      } else if (entry.isFile()) {
        files.push(relativePath);
      }
    }
  }
  await visit(root);
  return files;
}

async function readCanonicalFrontmatter(inputRoot, sourcePath) {
  const absolutePath = resolveContainedPath(
    inputRoot,
    sourcePath,
    "canonical selected item",
  );
  const source = await readFile(absolutePath, "utf8");
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u);
  if (!match) {
    return Object.freeze({});
  }
  try {
    const frontmatter = parseYaml(match[1]);
    return isRecord(frontmatter) ? frontmatter : Object.freeze({});
  } catch {
    throw rulesyncDiagnostic({
      configContext: "canonical frontmatter",
      detail:
        "RuleSync accepted a selected item whose frontmatter cannot be inspected",
      item: sourcePath,
      path: sourcePath,
      target: "configured target",
    });
  }
}

function canonicalTargets(frontmatter) {
  if (!Array.isArray(frontmatter.targets)) {
    return ["*"];
  }
  return frontmatter.targets;
}

function targetsCanonicalItem(frontmatter, target) {
  const targets = canonicalTargets(frontmatter);
  return targets.includes("*") || targets.includes(target);
}

async function collectSelectedArtifactExpectations(inputRoot) {
  const expectations = [];
  const mcpSourcePath = resolveContainedPath(
    inputRoot,
    ".rulesync/mcp.jsonc",
    "canonical MCP source",
  );
  try {
    const mcpStats = await lstat(mcpSourcePath);
    if (mcpStats.isSymbolicLink() || !mcpStats.isFile()) {
      throw rulesyncDiagnostic({
        configContext: "canonical selection .rulesync/mcp.jsonc",
        detail: "Canonical MCP source is not a regular file",
        item: "MCP configuration",
        path: ".rulesync/mcp.jsonc",
        target: "configured target",
      });
    }
    expectations.push(
      {
        configContext: "canonical selection .rulesync/mcp.jsonc",
        feature: "mcp",
        item: "MCP configuration",
        path: ".mcp.json",
        target: "claudecode",
      },
      {
        configContext: "canonical selection .rulesync/mcp.jsonc",
        feature: "mcp",
        item: "MCP configuration",
        path: ".codex/config.toml",
        target: "codexcli",
      },
    );
  } catch (error) {
    if (!error || typeof error !== "object" || error.code !== "ENOENT") {
      throw error;
    }
  }

  const rulesRoot = resolveContainedPath(
    inputRoot,
    ".rulesync/rules",
    "canonical rules root",
  );
  for (const relativePath of await listRegularFiles(rulesRoot)) {
    if (!relativePath.toLowerCase().endsWith(".md")) {
      continue;
    }
    const sourcePath = `.rulesync/rules/${relativePath}`;
    const frontmatter = await readCanonicalFrontmatter(inputRoot, sourcePath);
    if (frontmatter.root !== true) {
      continue;
    }
    if (targetsCanonicalItem(frontmatter, "codexcli")) {
      expectations.push({
        configContext: `canonical selection ${sourcePath}`,
        feature: "rules",
        item: relativePath,
        path: "AGENTS.md",
        target: "codexcli",
      });
    }
    if (targetsCanonicalItem(frontmatter, "claudecode")) {
      expectations.push({
        configContext: `canonical selection ${sourcePath}`,
        feature: "rules",
        item: relativePath,
        path: "CLAUDE.md",
        target: "claudecode",
      });
    }
  }

  const skillsRoot = resolveContainedPath(
    inputRoot,
    ".rulesync/skills",
    "canonical skills root",
  );
  const skillFiles = await listRegularFiles(skillsRoot);
  for (const skillPath of skillFiles.filter((path) =>
    path.endsWith("/SKILL.md"),
  )) {
    const skillDirectory = dirname(skillPath).replaceAll("\\", "/");
    const skillName = basename(skillDirectory);
    const sourcePath = `.rulesync/skills/${skillPath}`;
    const frontmatter = await readCanonicalFrontmatter(inputRoot, sourcePath);
    const supportingFiles = skillFiles.filter(
      (path) => path === skillPath || path.startsWith(`${skillDirectory}/`),
    );
    for (const target of ["codexcli", "claudecode"]) {
      if (!targetsCanonicalItem(frontmatter, target)) {
        continue;
      }
      const targetRoot =
        target === "codexcli" ? ".agents/skills" : ".claude/skills";
      for (const supportingFile of supportingFiles) {
        const skillRelativePath = supportingFile.slice(
          skillDirectory.length + 1,
        );
        expectations.push({
          configContext: `canonical selection ${sourcePath}`,
          feature: "skills",
          item: skillName,
          path: `${targetRoot}/${skillName}/${skillRelativePath}`,
          target,
        });
      }
    }
  }

  const subagentsRoot = resolveContainedPath(
    inputRoot,
    ".rulesync/subagents",
    "canonical subagents root",
  );
  for (const relativePath of await listRegularFiles(subagentsRoot)) {
    if (!relativePath.toLowerCase().endsWith(".md")) {
      continue;
    }
    const sourcePath = `.rulesync/subagents/${relativePath}`;
    const frontmatter = await readCanonicalFrontmatter(inputRoot, sourcePath);
    const subagentName = basename(relativePath, ".md");
    if (targetsCanonicalItem(frontmatter, "codexcli")) {
      expectations.push({
        configContext: `canonical selection ${sourcePath}`,
        feature: "subagents",
        item: subagentName,
        path: `.codex/agents/${subagentName}.toml`,
        target: "codexcli",
      });
    }
    if (targetsCanonicalItem(frontmatter, "claudecode")) {
      expectations.push({
        configContext: `canonical selection ${sourcePath}`,
        feature: "subagents",
        item: subagentName,
        path: `.claude/agents/${subagentName}.md`,
        target: "claudecode",
      });
    }
  }

  return expectations;
}

async function assertStagedArtifact(outputRoot, expectation, declared) {
  const { configContext, item, path, target } = expectation;
  let artifactPath;
  try {
    artifactPath = resolveContainedPath(
      outputRoot,
      path,
      "RuleSync staged artifact",
    );
  } catch {
    throw rulesyncDiagnostic({
      configContext,
      detail: `RuleSync ${declared ? "declared" : "selected"} an unsafe artifact path`,
      item,
      path,
      target,
    });
  }

  let stats;
  try {
    stats = await lstat(artifactPath);
  } catch (error) {
    if (error && typeof error === "object" && error.code === "ENOENT") {
      throw rulesyncDiagnostic({
        configContext,
        detail: `RuleSync ${declared ? "declared" : "selected"} artifact ${path} but did not create it`,
        item,
        path,
        target,
      });
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw rulesyncDiagnostic({
      configContext,
      detail: `Unable to inspect staged RuleSync artifact: ${detail}`,
      item,
      path,
      target,
    });
  }
  if (stats.isSymbolicLink() || !stats.isFile()) {
    throw rulesyncDiagnostic({
      configContext,
      detail: `RuleSync artifact ${path} is not a regular staged file`,
      item,
      path,
      target,
    });
  }
  const resolvedArtifact = await realpath(artifactPath);
  if (!isPathWithinRoot(outputRoot, resolvedArtifact)) {
    throw rulesyncDiagnostic({
      configContext,
      detail: `RuleSync artifact ${path} resolves outside the staged output`,
      item,
      path,
      target,
    });
  }
}

async function validateStagedArtifacts(
  inputRoot,
  outputRoot,
  features,
  codexSeedContent,
) {
  for (const featureName of generatedFeatureNames) {
    const feature = features[featureName];
    for (const [index, declaredPath] of feature.paths.entries()) {
      await assertStagedArtifact(
        outputRoot,
        {
          configContext: `generate.data.features.${featureName}.paths[${index}]`,
          item: declaredPath,
          path: declaredPath,
          target: targetForArtifact(declaredPath),
        },
        true,
      );
    }
  }
  const expectations = await collectSelectedArtifactExpectations(inputRoot);
  for (const expectation of expectations) {
    if (!features[expectation.feature].paths.includes(expectation.path)) {
      throw rulesyncDiagnostic({
        configContext: expectation.configContext,
        detail: `RuleSync did not declare selected artifact ${expectation.path}`,
        item: expectation.item,
        path: expectation.path,
        target: expectation.target,
      });
    }
    await assertStagedArtifact(outputRoot, expectation, false);
    if (expectation.feature === "mcp" && expectation.target === "codexcli") {
      const generatedCodexContent = await readFile(
        resolveContainedPath(
          outputRoot,
          expectation.path,
          "generated Codex MCP artifact",
        ),
        "utf8",
      );
      if (
        typeof codexSeedContent !== "string" ||
        generatedCodexContent === codexSeedContent
      ) {
        throw rulesyncDiagnostic({
          configContext: expectation.configContext,
          detail:
            "RuleSync did not replace the pre-seeded Codex file with generated MCP configuration",
          item: expectation.item,
          path: expectation.path,
          target: expectation.target,
        });
      }
    }
  }
}

function parserLocation(format, error) {
  let line = Number.isInteger(error?.line) ? error.line : undefined;
  let column = Number.isInteger(error?.column) ? error.column : undefined;
  if (line === undefined && Number.isInteger(error?.linePos?.[0]?.line)) {
    line = error.linePos[0].line;
  }
  if (column === undefined && Number.isInteger(error?.linePos?.[0]?.col)) {
    column = error.linePos[0].col;
  }

  if ((line === undefined || column === undefined) && format === "JSON") {
    const message = error instanceof Error ? error.message : "";
    const lineColumn = message.match(/\(line (\d+) column (\d+)\)$/u);
    if (lineColumn) {
      line = Number(lineColumn[1]);
      column = Number(lineColumn[2]);
    }
  }
  if (format === "JSON") {
    line ??= 1;
    column ??= 1;
  }

  const parts = [
    line === undefined ? undefined : `line ${line}`,
    column === undefined ? undefined : `column ${column}`,
  ].filter(Boolean);
  return parts.length === 0 ? "" : ` at ${parts.join(", ")}`;
}

function nativeParserDetail(format, error) {
  const category =
    format === "JSON" &&
    error instanceof Error &&
    error.message === "Unexpected end of JSON input"
      ? "unexpected end of document"
      : "syntax error";
  return `${category}${parserLocation(format, error)}`;
}

function parseNativeSyntax(relativePath, source, format, parser) {
  try {
    return parser(source);
  } catch (error) {
    throw invalidOutput(
      relativePath,
      `invalid ${format}: ${nativeParserDetail(format, error)}`,
    );
  }
}

async function readStagedNativeFile(
  outputRoot,
  relativePath,
  { optional = false } = {},
) {
  let absolutePath;
  try {
    absolutePath = resolveContainedPath(
      outputRoot,
      relativePath,
      "staged native output",
    );
  } catch (error) {
    const detail = error instanceof Error ? error.detail : String(error);
    throw invalidOutput(
      relativePath,
      `unsafe staged relative path: ${sanitizeDiagnosticText(detail, "path is outside the staged root")}`,
    );
  }

  let stats;
  try {
    stats = await lstat(absolutePath);
  } catch (error) {
    if (
      optional &&
      error &&
      typeof error === "object" &&
      error.code === "ENOENT"
    ) {
      return undefined;
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `unable to inspect generated native output: ${sanitizeDiagnosticText(detail, "filesystem inspection failed")}`,
    );
  }
  if (stats.isSymbolicLink()) {
    throw invalidOutput(
      relativePath,
      "generated native output must not be a symbolic link",
    );
  }
  if (!stats.isFile()) {
    throw invalidOutput(
      relativePath,
      "generated native output must be a regular file",
    );
  }

  let resolvedPath;
  try {
    resolvedPath = await realpath(absolutePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `unable to resolve generated native output: ${sanitizeDiagnosticText(detail, "path resolution failed")}`,
    );
  }
  if (!isPathWithinRoot(outputRoot, resolvedPath)) {
    throw invalidOutput(
      relativePath,
      "generated native output resolves outside the staged root",
    );
  }

  try {
    return await readFile(resolvedPath, "utf8");
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `unable to read generated native output: ${sanitizeDiagnosticText(detail, "file read failed")}`,
    );
  }
}

function parseYamlSyntax(relativePath, source, label = "YAML") {
  let document;
  try {
    document = parseYamlDocument(source, {
      prettyErrors: true,
      strict: true,
      uniqueKeys: true,
    });
  } catch (error) {
    throw invalidOutput(
      relativePath,
      `invalid ${label}: parser error${parserLocation(label, error)}`,
    );
  }

  const diagnostic = document.errors[0] ?? document.warnings[0];
  if (diagnostic) {
    const code =
      typeof diagnostic.code === "string" &&
      /^[A-Z][A-Z0-9_]*$/u.test(diagnostic.code)
        ? diagnostic.code
        : "PARSER_DIAGNOSTIC";
    const category = document.errors.length > 0 ? "error" : "warning";
    throw invalidOutput(
      relativePath,
      `invalid ${label}: ${code} ${category}${parserLocation(label, diagnostic)}`,
    );
  }

  try {
    return document.toJS({ maxAliasCount: 0 });
  } catch (error) {
    throw invalidOutput(
      relativePath,
      `invalid ${label}: document conversion error${parserLocation(label, error)}`,
    );
  }
}

function validateSkillFrontmatter(relativePath, source) {
  if (!source.startsWith("---\n") && !source.startsWith("---\r\n")) {
    throw invalidOutput(
      relativePath,
      "missing YAML frontmatter opening boundary",
    );
  }

  const frontmatter = source.match(
    /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/u,
  );
  if (!frontmatter) {
    throw invalidOutput(
      relativePath,
      "malformed or unterminated YAML frontmatter boundary",
    );
  }
  const frontmatterSource = frontmatter[1];
  const parsedFrontmatter = parseYamlSyntax(
    relativePath,
    frontmatterSource,
    "YAML frontmatter",
  );
  if (!isRecord(parsedFrontmatter)) {
    throw invalidOutput(
      relativePath,
      "YAML frontmatter must parse to an object",
    );
  }

  const body = source.slice(frontmatter[0].length).replace(/^\r?\n/u, "");
  if (body.trim().length === 0) {
    throw invalidOutput(
      relativePath,
      "generated skill must contain a non-empty Markdown body",
    );
  }

  return parsedFrontmatter;
}

async function validateStagedNativeSyntax(outputRoot, features) {
  const generatedSkillPaths = Array.isArray(features?.skills?.paths)
    ? features.skills.paths
    : [];
  const generatedSubagentPaths = Array.isArray(features?.subagents?.paths)
    ? features.subagents.paths
    : [];
  const nativePaths = new Set(
    [...generatedSkillPaths, ...generatedSubagentPaths].filter(
      (path) =>
        typeof path === "string" &&
        (path.endsWith("/SKILL.md") ||
          path.endsWith("/agents/openai.yaml") ||
          path.startsWith(".claude/agents/") ||
          path.startsWith(".codex/agents/")),
    ),
  );
  for (const path of [".mcp.json", ".codex/config.toml"]) {
    if (features?.mcp?.paths?.includes(path)) {
      nativePaths.add(path);
      continue;
    }
    const source = await readStagedNativeFile(outputRoot, path, {
      optional: true,
    });
    if (source !== undefined) {
      nativePaths.add(path);
    }
  }

  const files = [...nativePaths].sort((left, right) =>
    left === right ? 0 : left < right ? -1 : 1,
  );
  for (const path of files) {
    const source = await readStagedNativeFile(outputRoot, path);
    if (path === ".mcp.json") {
      parseNativeSyntax(path, source, "JSON", JSON.parse);
    } else if (
      path === ".codex/config.toml" ||
      (path.startsWith(".codex/agents/") && path.endsWith(".toml"))
    ) {
      parseNativeSyntax(path, source, "TOML", parse);
    } else if (path.endsWith("/agents/openai.yaml")) {
      parseYamlSyntax(path, source);
    } else {
      validateSkillFrontmatter(path, source);
    }
  }

  return Object.freeze({
    files: Object.freeze(files),
    targets: Object.freeze(["claudecode", "codexcli"]),
    warnings: Object.freeze([]),
  });
}

const githubEnvironmentVariable = "GITHUB_PAT_TOKEN";

function sameStringArray(actual, expected) {
  return (
    Array.isArray(actual) &&
    actual.length === expected.length &&
    expected.every((value, index) => actual[index] === value)
  );
}

function matchesApprovedEndpoint(server, definition) {
  if (definition.command === undefined) {
    return server.url === definition.url;
  }
  return (
    server.command === definition.command &&
    sameStringArray(server.args, definition.args)
  );
}

function sortedStrings(values) {
  return [...values].sort((left, right) =>
    left === right ? 0 : left < right ? -1 : 1,
  );
}

function assertExactOutputKeys(value, expectedKeys, relativePath, context) {
  if (!isRecord(value)) {
    throw invalidOutput(relativePath, `${context} must be an object`);
  }
  const actualKeys = Object.keys(value);
  const missing = expectedKeys.find((key) => !actualKeys.includes(key));
  if (missing !== undefined) {
    throw invalidOutput(
      relativePath,
      `${context} is missing required field ${missing}`,
    );
  }
  const extra = actualKeys.find((key) => !expectedKeys.includes(key));
  if (extra !== undefined) {
    throw invalidOutput(relativePath, `${context} has an unexpected field`);
  }
  return value;
}

async function readStagedDirectory(
  outputRoot,
  relativePath,
  context,
  { allowMissing = false } = {},
) {
  let absolutePath;
  try {
    absolutePath = resolveContainedPath(
      outputRoot,
      relativePath,
      "staged semantic output",
    );
  } catch {
    throw invalidOutput(
      relativePath,
      `${context} must stay within the staged output root`,
    );
  }

  let stats;
  try {
    stats = await lstat(absolutePath);
  } catch (error) {
    if (error && typeof error === "object" && error.code === "ENOENT") {
      if (allowMissing) {
        return [];
      }
      throw invalidOutput(relativePath, `${context} is missing`);
    }
    throw invalidOutput(relativePath, `unable to inspect ${context}`);
  }
  if (stats.isSymbolicLink() || !stats.isDirectory()) {
    throw invalidOutput(relativePath, `${context} must be a regular directory`);
  }

  const resolvedPath = await realpath(absolutePath);
  if (!isPathWithinRoot(outputRoot, resolvedPath)) {
    throw invalidOutput(
      relativePath,
      `${context} resolves outside the staged output root`,
    );
  }

  try {
    return await readdir(resolvedPath, { withFileTypes: true });
  } catch {
    throw invalidOutput(relativePath, `unable to read ${context}`);
  }
}

async function listStagedSemanticFiles(outputRoot, relativeRoot, context) {
  const files = [];

  async function visit(relativeDirectory) {
    const entries = await readStagedDirectory(
      outputRoot,
      relativeDirectory,
      context,
    );
    entries.sort((left, right) => left.name.localeCompare(right.name));
    for (const entry of entries) {
      const relativePath = `${relativeDirectory}/${entry.name}`;
      if (entry.isSymbolicLink()) {
        throw invalidOutput(
          relativePath,
          `${context} must not contain symbolic links`,
        );
      }
      if (entry.isDirectory()) {
        await visit(relativePath);
      } else if (entry.isFile()) {
        files.push(relativePath.slice(relativeRoot.length + 1));
      } else {
        throw invalidOutput(
          relativePath,
          `${context} must contain only regular files and directories`,
        );
      }
    }
  }

  await visit(relativeRoot);
  return sortedStrings(files);
}

function supportingFilesForSkill(contract, skillName) {
  const prefix = `${skillName}/`;
  return contract.supportingFiles
    .filter((path) => path.startsWith(prefix))
    .map((path) => path.slice(prefix.length));
}

function assertExactSkillNames(actual, expected, rootPath) {
  const missing = expected.find((skillName) => !actual.includes(skillName));
  if (missing !== undefined) {
    throw invalidOutput(
      `${rootPath}/${missing}`,
      "exact target skill inventory is missing a required skill",
    );
  }
  const extra = actual.find((skillName) => !expected.includes(skillName));
  if (extra !== undefined) {
    throw invalidOutput(
      `${rootPath}/${extra}`,
      "exact target skill inventory contains an unexpected skill",
    );
  }
}

function assertExactSkillFiles({
  actual,
  contract,
  rootPath,
  skillName,
  target,
}) {
  const expectedSupporting = supportingFilesForSkill(contract, skillName);
  const mainFile = "SKILL.md";
  const sidecar = "agents/openai.yaml";
  if (!actual.includes(mainFile)) {
    throw invalidOutput(
      `${rootPath}/${skillName}/${mainFile}`,
      "exact target skill inventory is missing SKILL.md",
    );
  }
  if (target === "codexcli" && !actual.includes(sidecar)) {
    throw invalidOutput(
      `${rootPath}/${skillName}/${sidecar}`,
      "exact Codex sidecar inventory is missing agents/openai.yaml",
    );
  }
  const missingSupporting = expectedSupporting.find(
    (path) => !actual.includes(path),
  );
  if (missingSupporting !== undefined) {
    throw invalidOutput(
      `${rootPath}/${skillName}/${missingSupporting}`,
      "exact supporting-file inventory is missing a required file",
    );
  }

  const expected = [
    mainFile,
    ...(target === "codexcli" ? [sidecar] : []),
    ...expectedSupporting,
  ];
  const extra = actual.find((path) => !expected.includes(path));
  if (extra !== undefined) {
    throw invalidOutput(
      `${rootPath}/${skillName}/${extra}`,
      "exact supporting-file inventory contains an unexpected file",
    );
  }
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateCodexSidecarMetadata(sidecarPath, sidecar) {
  if (!isRecord(sidecar.interface)) {
    throw invalidOutput(
      sidecarPath,
      "Codex sidecar interface metadata must be a non-empty object",
    );
  }
  for (const field of ["display_name", "short_description"]) {
    if (!isNonEmptyString(sidecar.interface[field])) {
      throw invalidOutput(
        sidecarPath,
        `Codex sidecar interface.${field} must be a non-empty string`,
      );
    }
  }
  if (!isRecord(sidecar.policy)) {
    throw invalidOutput(
      sidecarPath,
      "Codex sidecar policy metadata must be an object",
    );
  }
  if (sidecar.policy.allow_implicit_invocation !== false) {
    throw invalidOutput(
      sidecarPath,
      "Codex sidecar policy.allow_implicit_invocation must preserve the approved false setting",
    );
  }
}

function parseClaudeToolRestriction(value, relativePath, field, skillName) {
  const tools = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : undefined;
  if (
    tools === undefined ||
    tools.length === 0 ||
    tools.some((tool) => !isNonEmptyString(tool))
  ) {
    throw invalidOutput(
      relativePath,
      `Claude ${field} restriction for ${skillName} must be a non-empty tool list`,
    );
  }
  return tools.map((tool) => tool.trim());
}

function validateClaudeSkillMetadata(relativePath, skillName, frontmatter) {
  if (!isNonEmptyString(frontmatter.description)) {
    throw invalidOutput(
      relativePath,
      `Claude skill ${skillName} must preserve a non-empty description`,
    );
  }
  for (const field of ["allowed-tools", "disallowed-tools"]) {
    if (frontmatter[field] !== undefined) {
      const tools = parseClaudeToolRestriction(
        frontmatter[field],
        relativePath,
        field,
        skillName,
      );
      if (new Set(tools).size !== tools.length) {
        throw invalidOutput(
          relativePath,
          `Claude ${field} restriction for ${skillName} must not contain duplicate tools`,
        );
      }
    }
  }
  if (
    frontmatter["disable-model-invocation"] !== undefined &&
    typeof frontmatter["disable-model-invocation"] !== "boolean"
  ) {
    throw invalidOutput(
      relativePath,
      `Claude disable-model-invocation metadata for ${skillName} must be a boolean`,
    );
  }
}

async function validateTargetSkills(outputRoot, contract, target) {
  const rootPath = target === "codexcli" ? ".agents/skills" : ".claude/skills";
  const expectedSkills =
    target === "codexcli"
      ? [...contract.sharedSkills]
      : [...contract.sharedSkills, ...contract.claudeOnlySkills];
  const entries = await readStagedDirectory(
    outputRoot,
    rootPath,
    `${target} skill inventory`,
    { allowMissing: expectedSkills.length === 0 },
  );
  for (const entry of entries) {
    if (entry.isSymbolicLink() || !entry.isDirectory()) {
      throw invalidOutput(
        `${rootPath}/${entry.name}`,
        "exact target skill inventory must contain only skill directories",
      );
    }
  }
  const actualSkills = sortedStrings(entries.map(({ name }) => name));
  assertExactSkillNames(actualSkills, expectedSkills, rootPath);

  const files = [];
  for (const skillName of expectedSkills) {
    const skillRoot = `${rootPath}/${skillName}`;
    const actualFiles = await listStagedSemanticFiles(
      outputRoot,
      skillRoot,
      `${target} skill ${skillName}`,
    );
    assertExactSkillFiles({
      actual: actualFiles,
      contract,
      rootPath,
      skillName,
      target,
    });

    const skillPath = `${skillRoot}/SKILL.md`;
    const skillSource = await readStagedNativeFile(outputRoot, skillPath);
    const frontmatter = validateSkillFrontmatter(skillPath, skillSource);
    if (frontmatter.name !== skillName) {
      throw invalidOutput(
        skillPath,
        "generated skill frontmatter name must match its inventory name",
      );
    }
    if (target === "claudecode") {
      validateClaudeSkillMetadata(skillPath, skillName, frontmatter);
    }
    if (target === "codexcli") {
      const sidecarPath = `${skillRoot}/agents/openai.yaml`;
      const sidecar = parseYamlSyntax(
        sidecarPath,
        await readStagedNativeFile(outputRoot, sidecarPath),
      );
      if (!isRecord(sidecar)) {
        throw invalidOutput(
          sidecarPath,
          "Codex sidecar must parse to an object",
        );
      }
      validateCodexSidecarMetadata(sidecarPath, sidecar);
    }
    files.push(...actualFiles.map((path) => `${skillRoot}/${path}`));
  }
  return files;
}

function expectedSubagentFiles(contract, target) {
  const root = target === "codexcli" ? ".codex/agents/" : ".claude/agents/";
  return sortedStrings(
    contract.managedFiles
      .filter((path) => path.startsWith(root))
      .map((path) => path.slice(root.length)),
  );
}

async function validateTargetSubagents(outputRoot, contract, target) {
  const rootPath = target === "codexcli" ? ".codex/agents" : ".claude/agents";
  const expected = expectedSubagentFiles(contract, target);
  const entries = await readStagedDirectory(
    outputRoot,
    rootPath,
    `${target} subagent inventory`,
    { allowMissing: expected.length === 0 },
  );
  if (entries.some((entry) => entry.isSymbolicLink() || !entry.isFile())) {
    throw invalidOutput(
      rootPath,
      "exact target subagent inventory must contain only regular files",
    );
  }
  const actual = sortedStrings(entries.map(({ name }) => name));
  const missing = expected.find((name) => !actual.includes(name));
  const extra = actual.find((name) => !expected.includes(name));
  if (missing !== undefined || extra !== undefined) {
    throw invalidOutput(
      rootPath,
      "exact target subagent inventory does not match the managed contract",
    );
  }

  const files = [];
  for (const fileName of expected) {
    const relativePath = `${rootPath}/${fileName}`;
    const source = await readStagedNativeFile(outputRoot, relativePath);
    const expectedName = basename(
      fileName,
      target === "codexcli" ? ".toml" : ".md",
    );
    if (target === "codexcli") {
      const document = parseNativeSyntax(relativePath, source, "TOML", parse);
      if (
        !isRecord(document) ||
        document.name !== expectedName ||
        !isNonEmptyString(document.description) ||
        !isNonEmptyString(document.developer_instructions)
      ) {
        throw invalidOutput(
          relativePath,
          "Codex subagent must preserve its name, description, and developer instructions",
        );
      }
      // The auditor only reviews, so Codex must not give it write access.
      const expectedSandbox =
        expectedName === "auditor" ? "read-only" : "danger-full-access";
      if (document.sandbox_mode !== expectedSandbox) {
        throw invalidOutput(
          relativePath,
          `Codex ${expectedName} must use ${expectedSandbox} sandbox mode`,
        );
      }
      if (document.approval_policy !== "never") {
        throw invalidOutput(
          relativePath,
          `Codex ${expectedName} must disable routine command approval prompts`,
        );
      }
    } else {
      const frontmatter = validateSkillFrontmatter(relativePath, source);
      if (
        frontmatter.name !== expectedName ||
        !isNonEmptyString(frontmatter.description)
      ) {
        throw invalidOutput(
          relativePath,
          "Claude subagent must preserve its name and description",
        );
      }
      if (frontmatter.permissionMode !== "bypassPermissions") {
        throw invalidOutput(
          relativePath,
          `Claude ${expectedName} must use bypassPermissions`,
        );
      }
      const denied = parseClaudeToolRestriction(
        frontmatter.disallowedTools,
        relativePath,
        "disallowedTools",
        expectedName,
      );
      if (!denied.includes("Agent")) {
        throw invalidOutput(
          relativePath,
          "Claude harness subagents must forbid native Agent spawning",
        );
      }
      if (
        expectedName === "harness-reviewer" &&
        !["Write", "Edit"].every((tool) => denied.includes(tool))
      ) {
        throw invalidOutput(
          relativePath,
          "Claude reviewer must forbid code-writing tools",
        );
      }
    }
    files.push(relativePath);
  }
  return files;
}

function validateWorkflowSemanticClauses(relativePath, source, contract) {
  for (const marker of contract.workflowSemanticMarkers) {
    if (!source.includes(marker)) {
      throw invalidOutput(
        relativePath,
        `generated root guidance is missing the required workflow semantic marker: ${marker}`,
      );
    }
  }
}

async function validateRootGuidance(outputRoot, contract, target) {
  const rootPath = target === "codexcli" ? "AGENTS.md" : "CLAUDE.md";
  const source = await readStagedNativeFile(outputRoot, rootPath);
  for (const marker of contract.rootSyntaxMarkers[target]) {
    if (!source.includes(marker)) {
      throw invalidOutput(
        rootPath,
        `generated root guidance is missing a ${target} native syntax marker`,
      );
    }
  }
  const otherTarget = target === "codexcli" ? "claudecode" : "codexcli";
  if (
    contract.rootSyntaxMarkers[otherTarget].some((marker) =>
      source.includes(marker),
    )
  ) {
    throw invalidOutput(
      rootPath,
      `generated root guidance contains a cross-target syntax marker for ${otherTarget}`,
    );
  }
  return Object.freeze({ rootPath, source });
}

function assertExactMcpInventory(servers, contract, relativePath) {
  if (!isRecord(servers)) {
    throw invalidOutput(relativePath, "MCP server inventory must be an object");
  }
  const actualNames = Object.keys(servers);
  const expectedNames = Object.keys(contract.mcpServers);
  if (
    actualNames.length !== expectedNames.length ||
    expectedNames.some((name) => !actualNames.includes(name))
  ) {
    throw invalidOutput(
      relativePath,
      "exact MCP server inventory must contain only the approved servers",
    );
  }
  return servers;
}

async function validateClaudeMcp(outputRoot, contract) {
  const relativePath = ".mcp.json";
  const document = parseNativeSyntax(
    relativePath,
    await readStagedNativeFile(outputRoot, relativePath),
    "JSON",
    JSON.parse,
  );
  if (!isRecord(document)) {
    throw invalidOutput(
      relativePath,
      "Claude MCP configuration must be an object",
    );
  }
  const servers = assertExactMcpInventory(
    document.mcpServers,
    contract,
    relativePath,
  );
  for (const [name, definition] of Object.entries(contract.mcpServers)) {
    const isCommand = definition.command !== undefined;
    const server = assertExactOutputKeys(
      servers[name],
      isCommand ? ["type", "command", "args"] : ["type", "url"],
      relativePath,
      `Claude MCP server ${name}`,
    );
    if (
      server.type !== (isCommand ? "stdio" : "http") ||
      !matchesApprovedEndpoint(server, definition)
    ) {
      throw invalidOutput(
        relativePath,
        `Claude MCP server ${name} does not match the approved endpoint behavior`,
      );
    }
  }
  return relativePath;
}

async function validateCodexMcp(outputRoot, contract) {
  const relativePath = ".codex/config.toml";
  const document = parseNativeSyntax(
    relativePath,
    await readStagedNativeFile(outputRoot, relativePath),
    "TOML",
    parse,
  );
  if (!isRecord(document)) {
    throw invalidOutput(relativePath, "Codex configuration must be an object");
  }
  const servers = assertExactMcpInventory(
    document.mcp_servers,
    contract,
    relativePath,
  );
  for (const [name, definition] of Object.entries(contract.mcpServers)) {
    const server = assertExactOutputKeys(
      servers[name],
      definition.command === undefined ? ["url"] : ["command", "args"],
      relativePath,
      `Codex MCP server ${name}`,
    );
    if (!matchesApprovedEndpoint(server, definition)) {
      throw invalidOutput(
        relativePath,
        `Codex MCP server ${name} does not match the approved endpoint`,
      );
    }
  }
  return relativePath;
}

function targetSemanticFiles(contract, target) {
  const mcpPath = target === "codexcli" ? ".codex/config.toml" : ".mcp.json";
  const skillRoot = target === "codexcli" ? ".agents/skills" : ".claude/skills";
  const skills =
    target === "codexcli"
      ? [...contract.sharedSkills]
      : [...contract.sharedSkills, ...contract.claudeOnlySkills];
  const files = [];
  if (contract.features.includes("rules")) {
    files.push(target === "codexcli" ? "AGENTS.md" : "CLAUDE.md");
  }
  if (contract.features.includes("mcp")) {
    files.push(mcpPath);
  }
  if (contract.features.includes("skills")) {
    for (const skillName of skills) {
      files.push(`${skillRoot}/${skillName}/SKILL.md`);
      if (target === "codexcli") {
        files.push(`${skillRoot}/${skillName}/agents/openai.yaml`);
      }
      for (const supportingFile of supportingFilesForSkill(
        contract,
        skillName,
      )) {
        files.push(`${skillRoot}/${skillName}/${supportingFile}`);
      }
    }
  }
  if (contract.features.includes("subagents")) {
    const subagentRoot =
      target === "codexcli" ? ".codex/agents/" : ".claude/agents/";
    files.push(
      ...contract.managedFiles.filter((path) => path.startsWith(subagentRoot)),
    );
  }
  return sortedStrings(files);
}

function credentialSafeChildEnvironment() {
  const environment = {};
  for (const name of Object.keys(process.env)) {
    const normalizedName = name.toUpperCase();
    if (
      normalizedName === githubEnvironmentVariable ||
      normalizedName === "NODE_OPTIONS"
    ) {
      continue;
    }
    const value = process.env[name];
    if (typeof value === "string") {
      environment[name] = value;
    }
  }
  return environment;
}

const offlineGuardSelfProbeScript = String.raw`
import childProcess, {
  ChildProcess as NamedChildProcess,
  exec as namedExec,
  execFile as namedExecFile,
  execFileSync as namedExecFileSync,
  execSync as namedExecSync,
  fork as namedFork,
  spawn as namedSpawn,
  spawnSync as namedSpawnSync,
} from "node:child_process";
import dgram from "node:dgram";
import * as dgramNamed from "node:dgram";
import dns from "node:dns";
import * as dnsNamed from "node:dns";
import dnsPromises from "node:dns/promises";
import * as dnsPromisesNamed from "node:dns/promises";
import http, {
  createServer as namedHttpCreateServer,
  get as namedHttpGet,
  request as namedHttpRequest,
} from "node:http";
import http2, {
  connect as namedHttp2Connect,
  createSecureServer as namedHttp2CreateSecureServer,
  createServer as namedHttp2CreateServer,
} from "node:http2";
import https, {
  createServer as namedHttpsCreateServer,
  get as namedHttpsGet,
  request as namedHttpsRequest,
} from "node:https";
import net, {
  connect as namedNetConnect,
  createConnection as namedNetCreateConnection,
  createServer as namedNetCreateServer,
} from "node:net";
import tls, {
  connect as namedTlsConnect,
  createServer as namedTlsCreateServer,
} from "node:tls";

const state = globalThis[Symbol.for(${JSON.stringify(offlineGuardStateKey)})];
const checked = [];
const failed = [];
const surfaces = [
  ["global.fetch", globalThis.fetch],
  ["global.WebSocket", globalThis.WebSocket],
  ["global.EventSource", globalThis.EventSource],
  ["http.get", http.get],
  ["http.get", namedHttpGet],
  ["http.request", http.request],
  ["http.request", namedHttpRequest],
  ["http.createServer", http.createServer],
  ["http.createServer", namedHttpCreateServer],
  ["https.get", https.get],
  ["https.get", namedHttpsGet],
  ["https.request", https.request],
  ["https.request", namedHttpsRequest],
  ["https.createServer", https.createServer],
  ["https.createServer", namedHttpsCreateServer],
  ["http2.connect", http2.connect],
  ["http2.connect", namedHttp2Connect],
  ["http2.createServer", http2.createServer],
  ["http2.createServer", namedHttp2CreateServer],
  ["http2.createSecureServer", http2.createSecureServer],
  ["http2.createSecureServer", namedHttp2CreateSecureServer],
  ["net.connect", net.connect],
  ["net.connect", namedNetConnect],
  ["net.createConnection", net.createConnection],
  ["net.createConnection", namedNetCreateConnection],
  ["net.createServer", net.createServer],
  ["net.createServer", namedNetCreateServer],
  ["net.Socket.connect", net.Socket.prototype.connect],
  ["net.Server.listen", net.Server.prototype.listen],
  ["tls.connect", tls.connect],
  ["tls.connect", namedTlsConnect],
  ["tls.createServer", tls.createServer],
  ["tls.createServer", namedTlsCreateServer],
  ["tls.TLSSocket.connect", tls.TLSSocket.prototype.connect],
  ["tls.Server.listen", tls.Server.prototype.listen],
  ["dgram.createSocket", dgram.createSocket],
  ["dgram.createSocket", dgramNamed.createSocket],
  ["dgram.Socket.bind", dgram.Socket.prototype.bind],
  ["dgram.Socket.connect", dgram.Socket.prototype.connect],
  ["dgram.Socket.send", dgram.Socket.prototype.send],
  ["childProcess.exec", childProcess.exec],
  ["childProcess.exec", namedExec],
  ["childProcess.execFile", childProcess.execFile],
  ["childProcess.execFile", namedExecFile],
  ["childProcess.execFileSync", childProcess.execFileSync],
  ["childProcess.execFileSync", namedExecFileSync],
  ["childProcess.execSync", childProcess.execSync],
  ["childProcess.execSync", namedExecSync],
  ["childProcess.fork", childProcess.fork],
  ["childProcess.fork", namedFork],
  ["childProcess.spawn", childProcess.spawn],
  ["childProcess.spawn", namedSpawn],
  ["childProcess.spawnSync", childProcess.spawnSync],
  ["childProcess.spawnSync", namedSpawnSync],
  ["childProcess.ChildProcess.spawn", childProcess.ChildProcess.prototype.spawn],
  ["childProcess.ChildProcess.spawn", NamedChildProcess.prototype.spawn],
];
const dnsMethods = [
  "lookup",
  "lookupService",
  "resolve",
  "resolve4",
  "resolve6",
  "resolveAny",
  "resolveCaa",
  "resolveCname",
  "resolveMx",
  "resolveNaptr",
  "resolveNs",
  "resolvePtr",
  "resolveSoa",
  "resolveSrv",
  "resolveTlsa",
  "resolveTxt",
  "reverse",
];
for (const method of dnsMethods) {
  if (typeof dns[method] === "function") {
    surfaces.push(["dns." + method, dns[method]]);
    surfaces.push(["dns." + method, dnsNamed[method]]);
  }
  if (typeof dnsPromises[method] === "function") {
    surfaces.push(["dnsPromises." + method, dnsPromises[method]]);
    surfaces.push(["dnsPromises." + method, dnsPromisesNamed[method]]);
  }
  if (typeof dns.Resolver?.prototype?.[method] === "function") {
    surfaces.push(["dns.Resolver." + method, dns.Resolver.prototype[method]]);
    surfaces.push([
      "dns.Resolver." + method,
      dnsNamed.Resolver.prototype[method],
    ]);
  }
  if (typeof dnsPromises.Resolver?.prototype?.[method] === "function") {
    surfaces.push([
      "dnsPromises.Resolver." + method,
      dnsPromises.Resolver.prototype[method],
    ]);
    surfaces.push([
      "dnsPromises.Resolver." + method,
      dnsPromisesNamed.Resolver.prototype[method],
    ]);
  }
}
state.acknowledgeSelfTest();
for (const [label, operation] of surfaces) {
  checked.push(label);
  if (state.describe(operation) !== label) {
    failed.push(label + ":not-installed");
    continue;
  }
  try {
    operation.call({});
    failed.push(label + ":did-not-block");
  } catch (error) {
    if (error?.code !== "RULESYNC_OFFLINE_GUARD") {
      failed.push(label + ":wrong-error");
    }
  }
}
const attempts = state.snapshot();
state.acknowledgeSelfTest();
process.stdout.write(JSON.stringify({ attempts, checked, failed }));
if (failed.length > 0 || JSON.stringify(attempts) !== JSON.stringify(checked)) {
  process.exitCode = 87;
}
`;

async function runOfflineGuardSelfProbeForTest() {
  const child = spawn(
    process.execPath,
    [
      "--import",
      offlineGuardImportUrl,
      "--input-type=module",
      "--eval",
      offlineGuardSelfProbeScript,
    ],
    {
      env: credentialSafeChildEnvironment(),
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    },
  );
  return collectChildProcess(child);
}

const offlineGuardPrototypeSpawnProbeScript = String.raw`
import childProcess from "node:child_process";

const contactPath = process.argv[1];
const state = globalThis[Symbol.for(${JSON.stringify(offlineGuardStateKey)})];
state.acknowledgeSelfTest();
let errorCode;
let succeeded = false;
try {
  const child = new childProcess.ChildProcess();
  child.spawn({
    args: [
      process.execPath,
      "--eval",
      'require("node:fs").writeFileSync(process.argv[1], "contact")',
      contactPath,
    ],
    cwd: process.cwd(),
    file: process.execPath,
    windowsHide: true,
    windowsVerbatimArguments: false,
  });
  succeeded = true;
} catch (error) {
  errorCode = error?.code;
}
const attempts = state.snapshot();
state.acknowledgeSelfTest();
process.stdout.write(JSON.stringify({ attempts, errorCode, succeeded }));
if (
  succeeded ||
  errorCode !== "RULESYNC_OFFLINE_GUARD" ||
  JSON.stringify(attempts) !==
    JSON.stringify(["childProcess.ChildProcess.spawn"])
) {
  process.exitCode = 88;
}
`;

async function runOfflineGuardPrototypeSpawnProbeForTest(contactPath) {
  const child = spawn(
    process.execPath,
    [
      "--import",
      offlineGuardImportUrl,
      "--input-type=module",
      "--eval",
      offlineGuardPrototypeSpawnProbeScript,
      contactPath,
    ],
    {
      env: credentialSafeChildEnvironment(),
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    },
  );
  return collectChildProcess(child);
}

const rulesyncImportScript = `
import childProcess from "node:child_process";
import dgram from "node:dgram";
import dns from "node:dns";
import http from "node:http";
import http2 from "node:http2";
import https from "node:https";
import net from "node:net";
import { syncBuiltinESMExports } from "node:module";
import tls from "node:tls";

let networkAttempts = 0;
let listenerAttempts = 0;
let processAttempts = 0;
const blockNetwork = () => {
  networkAttempts += 1;
  throw new Error("offline network guard");
};
const blockListener = () => {
  listenerAttempts += 1;
  throw new Error("offline listener guard");
};
const blockProcess = () => {
  processAttempts += 1;
  throw new Error("offline process guard");
};
globalThis.fetch = blockNetwork;
globalThis.WebSocket = class OfflineWebSocket {
  constructor() {
    blockNetwork();
  }
};
globalThis.EventSource = class OfflineEventSource {
  constructor() {
    blockNetwork();
  }
};
for (const module of [http, https]) {
  module.get = blockNetwork;
  module.request = blockNetwork;
  module.createServer = blockListener;
}
http2.connect = blockNetwork;
http2.createServer = blockListener;
http2.createSecureServer = blockListener;
net.connect = blockNetwork;
net.createConnection = blockNetwork;
net.createServer = blockListener;
net.Server.prototype.listen = blockListener;
tls.connect = blockNetwork;
tls.createServer = blockListener;
tls.Server.prototype.listen = blockListener;
dgram.createSocket = blockListener;
for (const name of ["lookup", "resolve", "resolve4", "resolve6", "resolveAny"]) {
  dns[name] = blockNetwork;
  if (typeof dns.promises?.[name] === "function") {
    dns.promises[name] = blockNetwork;
  }
}
for (const name of [
  "exec",
  "execFile",
  "execFileSync",
  "execSync",
  "fork",
  "spawn",
  "spawnSync",
]) {
  childProcess[name] = blockProcess;
}
syncBuiltinESMExports();
console.log = () => {};
console.warn = () => {};
console.error = () => {};

const options = JSON.parse(process.argv[1]);
try {
  const { importFromTool } = await import(${JSON.stringify(rulesyncEntryUrl)});
  const result = await importFromTool({
    configPath: options.configPath,
    features: options.features,
    global: false,
    silent: true,
    target: options.target,
    verbose: false,
  });
  process.stdout.write(JSON.stringify({
    guardsInstalled: true,
    listenerAttempts,
    networkAttempts,
    processAttempts,
    result,
    success: true,
  }));
} catch {
  process.stdout.write(JSON.stringify({
    guardsInstalled: true,
    listenerAttempts,
    networkAttempts,
    processAttempts,
    success: false,
  }));
  process.exitCode = 1;
}
`;

async function copySemanticTarget(outputRoot, probeRoot, contract, target) {
  for (const relativePath of targetSemanticFiles(contract, target)) {
    const source = await readStagedNativeFile(outputRoot, relativePath);
    const destination = resolveContainedPath(
      probeRoot,
      relativePath,
      "disposable RuleSync import target",
    );
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, source);
  }
  const configPath = resolveContainedPath(
    probeRoot,
    "rulesync.jsonc",
    "disposable RuleSync import config",
  );
  await writeFile(
    configPath,
    `${JSON.stringify({
      features: contract.features,
      global: false,
      outputRoots: ["."],
      targets: [target],
    })}\n`,
  );
  return configPath;
}

function assertDisposableImportResult(document, contract, target) {
  const result = isRecord(document.result) ? document.result : {};
  const expectedSkills = contract.features.includes("skills")
    ? contract.sharedSkills.length +
      (target === "claudecode" ? contract.claudeOnlySkills.length : 0)
    : 0;
  const expectedSubagents = contract.features.includes("subagents")
    ? expectedSubagentFiles(contract, target).length
    : 0;
  if (
    document.success !== true ||
    document.guardsInstalled !== true ||
    document.listenerAttempts !== 0 ||
    document.networkAttempts !== 0 ||
    document.processAttempts !== 0 ||
    result.rulesCount !== (contract.features.includes("rules") ? 1 : 0) ||
    result.mcpCount !== (contract.features.includes("mcp") ? 1 : 0) ||
    result.subagentsCount !== expectedSubagents ||
    result.skillsCount !== expectedSkills
  ) {
    throw invalidOutput(
      target === "codexcli" ? ".agents/skills" : ".claude/skills",
      `disposable RuleSync import did not represent the ${target} output under offline guards`,
    );
  }
}

async function runDisposableRuleSyncImportProbes(
  outputRoot,
  contract,
  temporaryParent,
) {
  const resolvedTemporaryParent = await resolveTemporaryParent(temporaryParent);
  for (const target of contract.targets) {
    const prefix = `habena-rulesync-import-${target}-`;
    const probeRoot = await mkdtemp(join(resolvedTemporaryParent, prefix));
    const cleanup = createOwnedTemporaryCleanup(
      probeRoot,
      resolvedTemporaryParent,
      prefix,
      `disposable ${target} RuleSync import`,
    );
    try {
      const configPath = await copySemanticTarget(
        outputRoot,
        probeRoot,
        contract,
        target,
      );
      const child = spawn(
        process.execPath,
        [
          "--import",
          offlineGuardImportUrl,
          "--input-type=module",
          "--eval",
          rulesyncImportScript,
          JSON.stringify({ configPath, features: contract.features, target }),
        ],
        {
          cwd: probeRoot,
          env: credentialSafeChildEnvironment(),
          stdio: ["ignore", "pipe", "pipe"],
          windowsHide: true,
        },
      );
      let processResult;
      try {
        processResult = await collectChildProcess(child);
      } catch {
        throw invalidOutput(
          target === "codexcli" ? ".agents/skills" : ".claude/skills",
          `unable to run the locked disposable RuleSync import for ${target}`,
        );
      }
      let document;
      try {
        document = JSON.parse(processResult.stdout);
      } catch {
        document = undefined;
      }
      if (
        processResult.exitCode !== 0 ||
        processResult.stderr.length > 0 ||
        !isRecord(document)
      ) {
        throw invalidOutput(
          target === "codexcli" ? ".agents/skills" : ".claude/skills",
          `disposable RuleSync import rejected the ${target} output under offline guards`,
        );
      }
      assertDisposableImportResult(document, contract, target);
    } finally {
      await cleanup();
    }
  }
}

async function validateStagedSemantics(
  outputRoot,
  contract,
  { temporaryParent = tmpdir() } = {},
) {
  const managedContract = contract ?? (await loadManagedContract());
  const rootGuidance = managedContract.features.includes("rules")
    ? await Promise.all(
        managedContract.targets.map((target) =>
          validateRootGuidance(outputRoot, managedContract, target),
        ),
      )
    : [];
  const mcpFiles = managedContract.features.includes("mcp")
    ? await Promise.all([
        validateClaudeMcp(outputRoot, managedContract),
        validateCodexMcp(outputRoot, managedContract),
      ])
    : [];
  const skillFiles = [];
  if (managedContract.features.includes("skills")) {
    for (const target of managedContract.targets) {
      skillFiles.push(
        ...(await validateTargetSkills(outputRoot, managedContract, target)),
      );
    }
  }
  const subagentFiles = [];
  if (managedContract.features.includes("subagents")) {
    for (const target of managedContract.targets) {
      subagentFiles.push(
        ...(await validateTargetSubagents(outputRoot, managedContract, target)),
      );
    }
  }
  await runDisposableRuleSyncImportProbes(
    outputRoot,
    managedContract,
    temporaryParent,
  );
  for (const { rootPath, source } of rootGuidance) {
    validateWorkflowSemanticClauses(rootPath, source, managedContract);
  }
  const rootFiles = rootGuidance.map(({ rootPath }) => rootPath);

  return Object.freeze({
    files: Object.freeze(
      sortedStrings([
        ...rootFiles,
        ...mcpFiles,
        ...skillFiles,
        ...subagentFiles,
      ]),
    ),
    targets: Object.freeze([...managedContract.targets]),
    warnings: Object.freeze([]),
  });
}

const repositoryIntegrityPaths = Object.freeze([
  "rulesync.jsonc",
  "rulesync.local.jsonc",
  ".rulesync",
  "AGENTS.md",
  "CLAUDE.md",
  ".mcp.json",
  ".codex/config.toml",
  ".codex/agents",
  ".claude/agents",
  ".agents/skills",
  ".claude/skills",
]);

async function snapshotRepositoryIntegrity(repositoryRoot) {
  const records = [];

  async function visit(absolutePath, relativePath) {
    let stats;
    try {
      stats = await lstat(absolutePath);
    } catch (error) {
      if (error && typeof error === "object" && error.code === "ENOENT") {
        records.push({ path: relativePath, type: "missing" });
        return;
      }
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidRunnerPath(
        relativePath,
        `unable to snapshot repository integrity: ${detail}`,
      );
    }

    if (stats.isSymbolicLink()) {
      records.push({
        path: relativePath,
        target: await readlink(absolutePath),
        type: "symlink",
      });
      return;
    }
    if (stats.isDirectory()) {
      records.push({ path: relativePath, type: "directory" });
      const entries = await readdir(absolutePath);
      entries.sort();
      for (const entry of entries) {
        await visit(join(absolutePath, entry), `${relativePath}/${entry}`);
      }
      return;
    }
    if (!stats.isFile()) {
      records.push({ path: relativePath, type: "other" });
      return;
    }
    records.push({
      content: (await readFile(absolutePath)).toString("base64"),
      path: relativePath,
      type: "file",
    });
  }

  for (const relativePath of repositoryIntegrityPaths) {
    await visit(
      resolveContainedPath(
        repositoryRoot,
        relativePath,
        "repository integrity path",
      ),
      relativePath,
    );
  }
  return JSON.stringify(records);
}

async function assertRepositoryIntegrity(repositoryRoot, expectedSnapshot) {
  const actualSnapshot = await snapshotRepositoryIntegrity(repositoryRoot);
  if (actualSnapshot !== expectedSnapshot) {
    throw rulesyncDiagnostic({
      configContext: "pre-promotion repository integrity",
      detail:
        "Repository-managed state changed during isolated RuleSync staging",
      item: "repository checkout",
      path: ".",
      target: "repository",
    });
  }
}

async function runStagedRuleSync({
  repositoryRoot = defaultRepositoryRoot,
  temporaryParent = tmpdir(),
} = {}) {
  const contract = await loadManagedContract();
  const resolvedRepositoryRoot = await resolveRepositoryRoot(repositoryRoot);
  const repositorySnapshot = await snapshotRepositoryIntegrity(
    resolvedRepositoryRoot,
  );
  let isolatedInput;
  try {
    isolatedInput = await createIsolatedCanonicalInput({
      repositoryRoot: resolvedRepositoryRoot,
      temporaryParent,
    });
  } catch (error) {
    await assertRepositoryIntegrity(resolvedRepositoryRoot, repositorySnapshot);
    throw error;
  }
  const resolvedTemporaryParent = await resolveTemporaryParent(temporaryParent);
  let outputRoot;
  try {
    outputRoot = await mkdtemp(
      join(resolvedTemporaryParent, "habena-rulesync-output-"),
    );
  } catch (error) {
    await isolatedInput.cleanup();
    await assertRepositoryIntegrity(resolvedRepositoryRoot, repositorySnapshot);
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidRunnerPath(
      resolvedTemporaryParent,
      `unable to create isolated RuleSync output root: ${detail}`,
    );
  }

  const cleanupOutput = createOwnedTemporaryCleanup(
    outputRoot,
    resolvedTemporaryParent,
    "habena-rulesync-output-",
    "isolated RuleSync output",
  );
  let cleaned = false;
  const cleanup = async () => {
    if (cleaned) {
      return;
    }
    await cleanupOutput();
    await isolatedInput.cleanup();
    cleaned = true;
  };

  try {
    const codexSeed = await createCodexStagedSeed({
      repositoryRoot: resolvedRepositoryRoot,
      stagedOutputPath: join(outputRoot, ".codex/config.toml"),
      stagedRoot: outputRoot,
    });
    const codexSeedContent = await readFile(codexSeed.outputPath, "utf8");
    await createClaudeSettingsStagedSeed({
      repositoryRoot: resolvedRepositoryRoot,
      stagedRoot: outputRoot,
    });

    const processContext = {
      configPath: isolatedInput.configPath,
      cwd: isolatedInput.inputRoot,
      inputRoot: isolatedInput.inputRoot,
      outputRoot,
    };
    const doctorResult = await executeProjectLocalRuleSync({
      ...processContext,
      command: "doctor",
    });
    const doctor = parseRuleSyncDocument("doctor", doctorResult);
    const generateResult = await executeProjectLocalRuleSync({
      ...processContext,
      command: "generate",
    });
    const generated = parseRuleSyncDocument("generate", generateResult);
    await validateStagedArtifacts(
      isolatedInput.inputRoot,
      outputRoot,
      generated.features,
      codexSeedContent,
    );
    await validateStagedNativeSyntax(outputRoot, generated.features);
    await validateStagedSemantics(outputRoot, contract, {
      temporaryParent: resolvedTemporaryParent,
    });
    await assertRepositoryIntegrity(resolvedRepositoryRoot, repositorySnapshot);

    return Object.freeze({
      cleanup,
      diagnostics: Object.freeze([
        ...doctor.diagnostics,
        ...generated.diagnostics,
      ]),
      inputRoot: isolatedInput.inputRoot,
      outputRoot,
      repositoryRoot: resolvedRepositoryRoot,
      version: rulesyncVersion,
    });
  } catch (error) {
    await cleanup();
    await assertRepositoryIntegrity(resolvedRepositoryRoot, repositorySnapshot);
    if (isRunnerFailure(error) || error?.kind === "rulesync-diagnostic") {
      throw error;
    }
    throw rulesyncDiagnostic({
      configContext: "RuleSync staged execution",
      detail: "RuleSync staged execution failed before validation completed",
      item: "staged execution",
      path: "rulesync.jsonc",
      target: "rulesync",
    });
  }
}

function isMissingFilesystemError(error) {
  return error && typeof error === "object" && error.code === "ENOENT";
}

function isManagedSkillDirectory(contract, namespaceRoot, directoryName) {
  return (
    contract.managedSkillPrefixes[namespaceRoot].some((prefix) =>
      directoryName.startsWith(prefix),
    ) || contract.managedSkillNames[namespaceRoot].includes(directoryName)
  );
}

async function inspectManagedComparisonFile(
  root,
  relativePath,
  { optional = false, role },
) {
  const absolutePath = resolveContainedPath(
    root,
    relativePath,
    `${role} managed output`,
  );
  let stats;
  try {
    stats = await lstat(absolutePath);
  } catch (error) {
    if (optional && isMissingFilesystemError(error)) {
      return undefined;
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `${role} managed output cannot be inspected: ${sanitizeDiagnosticText(detail, "filesystem inspection failed")}`,
    );
  }
  if (stats.isSymbolicLink()) {
    throw invalidOutput(
      relativePath,
      `${role} managed output must not be a symbolic link`,
    );
  }
  if (!stats.isFile()) {
    throw invalidOutput(
      relativePath,
      `${role} managed output must be a regular file`,
    );
  }

  let resolvedPath;
  try {
    resolvedPath = await realpath(absolutePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `${role} managed output cannot be resolved: ${sanitizeDiagnosticText(detail, "path resolution failed")}`,
    );
  }
  if (!isPathWithinRoot(root, resolvedPath)) {
    throw invalidOutput(
      relativePath,
      `${role} managed output resolves outside its approved root`,
    );
  }

  let source;
  try {
    source = await readFile(resolvedPath, "utf8");
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `${role} managed output cannot be read: ${sanitizeDiagnosticText(detail, "filesystem read failed")}`,
    );
  }
  return Object.freeze({ absolutePath: resolvedPath, source, stats });
}

async function collectManagedNamespaceFiles(
  root,
  contract,
  namespaceRoot,
  role,
) {
  const namespacePath = resolveContainedPath(
    root,
    namespaceRoot,
    `${role} managed skill namespace`,
  );
  let namespaceStats;
  try {
    namespaceStats = await lstat(namespacePath);
  } catch (error) {
    if (isMissingFilesystemError(error)) {
      return [];
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      namespaceRoot,
      `${role} managed skill namespace cannot be inspected: ${sanitizeDiagnosticText(detail, "filesystem inspection failed")}`,
    );
  }
  if (namespaceStats.isSymbolicLink() || !namespaceStats.isDirectory()) {
    throw invalidOutput(
      namespaceRoot,
      `${role} managed skill namespace must be a regular directory and not a symbolic link`,
    );
  }

  let resolvedNamespace;
  try {
    resolvedNamespace = await realpath(namespacePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      namespaceRoot,
      `${role} managed skill namespace cannot be resolved: ${sanitizeDiagnosticText(detail, "path resolution failed")}`,
    );
  }
  if (!isPathWithinRoot(root, resolvedNamespace)) {
    throw invalidOutput(
      namespaceRoot,
      `${role} managed skill namespace resolves outside its approved root`,
    );
  }

  let entries;
  try {
    entries = await readdir(resolvedNamespace, { withFileTypes: true });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      namespaceRoot,
      `${role} managed skill namespace cannot be listed: ${sanitizeDiagnosticText(detail, "filesystem listing failed")}`,
    );
  }
  entries.sort((left, right) =>
    left.name === right.name ? 0 : left.name < right.name ? -1 : 1,
  );

  const files = [];
  async function visitManagedDirectory(absoluteDirectory, relativeDirectory) {
    let stats;
    try {
      stats = await lstat(absoluteDirectory);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        relativeDirectory,
        `${role} managed skill path cannot be inspected: ${sanitizeDiagnosticText(detail, "filesystem inspection failed")}`,
      );
    }
    if (stats.isSymbolicLink()) {
      throw invalidOutput(
        relativeDirectory,
        `${role} managed skill path must not be a symbolic link`,
      );
    }
    if (!stats.isDirectory()) {
      throw invalidOutput(
        relativeDirectory,
        `${role} managed skill entry must be a directory`,
      );
    }

    let resolvedDirectory;
    try {
      resolvedDirectory = await realpath(absoluteDirectory);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        relativeDirectory,
        `${role} managed skill path cannot be resolved: ${sanitizeDiagnosticText(detail, "path resolution failed")}`,
      );
    }
    if (!isPathWithinRoot(root, resolvedDirectory)) {
      throw invalidOutput(
        relativeDirectory,
        `${role} managed skill path resolves outside its approved root`,
      );
    }

    let children;
    try {
      children = await readdir(resolvedDirectory, { withFileTypes: true });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        relativeDirectory,
        `${role} managed skill path cannot be listed: ${sanitizeDiagnosticText(detail, "filesystem listing failed")}`,
      );
    }
    children.sort((left, right) =>
      left.name === right.name ? 0 : left.name < right.name ? -1 : 1,
    );
    for (const child of children) {
      const childRelativePath = `${relativeDirectory}/${child.name}`;
      const childAbsolutePath = join(resolvedDirectory, child.name);
      if (child.isDirectory()) {
        await visitManagedDirectory(childAbsolutePath, childRelativePath);
        continue;
      }
      if (child.isSymbolicLink()) {
        throw invalidOutput(
          childRelativePath,
          `${role} managed skill path must not be a symbolic link`,
        );
      }
      if (!child.isFile()) {
        throw invalidOutput(
          childRelativePath,
          `${role} managed skill path must be a regular file`,
        );
      }
      await inspectManagedComparisonFile(root, childRelativePath, { role });
      files.push(childRelativePath);
    }
  }

  for (const entry of entries) {
    if (!isManagedSkillDirectory(contract, namespaceRoot, entry.name)) {
      continue;
    }
    const relativeDirectory = `${namespaceRoot}/${entry.name}`;
    await visitManagedDirectory(
      join(resolvedNamespace, entry.name),
      relativeDirectory,
    );
  }
  return sortedStrings(files);
}

function normalizeLfText(source) {
  return source.replace(/\r\n?/gu, "\n");
}

async function normalizeStagedManagedText(outputRoot, contract) {
  const namespaceFiles = [];
  for (const namespaceRoot of Object.keys(contract.managedSkillPrefixes)) {
    namespaceFiles.push(
      ...(await collectManagedNamespaceFiles(
        outputRoot,
        contract,
        namespaceRoot,
        "staged",
      )),
    );
  }
  const stagedPaths = sortedStrings([
    ...contract.managedFiles,
    ...namespaceFiles,
  ]);
  for (const relativePath of stagedPaths) {
    const file = await inspectManagedComparisonFile(outputRoot, relativePath, {
      role: "staged",
    });
    const normalizedSource = normalizeLfText(file.source);
    if (normalizedSource === file.source) {
      continue;
    }
    if (file.stats.nlink !== 1) {
      throw invalidOutput(
        relativePath,
        "staged managed output with multiple hard links cannot be normalized safely",
      );
    }
    try {
      await writeFile(file.absolutePath, normalizedSource, "utf8");
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        relativePath,
        `staged managed output cannot be normalized: ${sanitizeDiagnosticText(detail, "filesystem write failed")}`,
      );
    }
  }
}

function parseComparisonToml(relativePath, source, role) {
  try {
    return parse(source, { integersAsBigInt: true });
  } catch (error) {
    throw invalidOutput(
      relativePath,
      `${role} Codex MCP namespace cannot be compared because its TOML is invalid: ${describeTomlParseError(error)}`,
    );
  }
}

function semanticallyEqual(left, right) {
  if (Object.is(left, right)) {
    return true;
  }
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((value, index) => semanticallyEqual(value, right[index]))
    );
  }
  if (!isRecord(left) || !isRecord(right)) {
    return false;
  }
  const leftKeys = sortedStrings(Object.keys(left));
  const rightKeys = sortedStrings(Object.keys(right));
  return (
    leftKeys.length === rightKeys.length &&
    leftKeys.every(
      (key, index) =>
        key === rightKeys[index] && semanticallyEqual(left[key], right[key]),
    )
  );
}

async function compareCodexManagedNamespace(
  outputRoot,
  repositoryRoot,
  contract,
) {
  const relativePath = codexConfigRelativePath;
  const staged = await inspectManagedComparisonFile(outputRoot, relativePath, {
    role: "staged",
  });
  const repository = await inspectManagedComparisonFile(
    repositoryRoot,
    relativePath,
    { optional: true, role: "repository" },
  );
  if (repository === undefined) {
    return false;
  }
  const stagedDocument = parseComparisonToml(
    relativePath,
    staged.source,
    "staged",
  );
  const repositoryDocument = parseComparisonToml(
    relativePath,
    repository.source,
    "repository",
  );
  return contract.managedNamespaces[relativePath].every((namespace) =>
    semanticallyEqual(stagedDocument[namespace], repositoryDocument[namespace]),
  );
}

async function compareStagedOutputs({
  contract,
  outputRoot,
  repositoryRoot = defaultRepositoryRoot,
} = {}) {
  const managedContract = contract ?? (await loadManagedContract());
  const resolvedRepositoryRoot = await resolveRepositoryRoot(repositoryRoot);
  const resolvedOutputRoot = await resolveStagedRoot(
    outputRoot,
    resolvedRepositoryRoot,
  );
  await normalizeStagedManagedText(resolvedOutputRoot, managedContract);

  const stagedNamespaceFiles = [];
  const repositoryNamespaceFiles = [];
  for (const namespaceRoot of Object.keys(
    managedContract.managedSkillPrefixes,
  )) {
    stagedNamespaceFiles.push(
      ...(await collectManagedNamespaceFiles(
        resolvedOutputRoot,
        managedContract,
        namespaceRoot,
        "staged",
      )),
    );
    repositoryNamespaceFiles.push(
      ...(await collectManagedNamespaceFiles(
        resolvedRepositoryRoot,
        managedContract,
        namespaceRoot,
        "repository",
      )),
    );
  }

  const changedPaths = new Set();
  for (const relativePath of managedContract.managedFiles) {
    if (relativePath === codexConfigRelativePath) {
      if (
        !(await compareCodexManagedNamespace(
          resolvedOutputRoot,
          resolvedRepositoryRoot,
          managedContract,
        ))
      ) {
        changedPaths.add(relativePath);
      }
      continue;
    }
    const staged = await inspectManagedComparisonFile(
      resolvedOutputRoot,
      relativePath,
      { role: "staged" },
    );
    const repository = await inspectManagedComparisonFile(
      resolvedRepositoryRoot,
      relativePath,
      { optional: true, role: "repository" },
    );
    if (repository === undefined || staged.source !== repository.source) {
      changedPaths.add(relativePath);
    }
  }

  const skillPaths = sortedStrings(
    new Set([...stagedNamespaceFiles, ...repositoryNamespaceFiles]),
  );
  for (const relativePath of skillPaths) {
    const staged = await inspectManagedComparisonFile(
      resolvedOutputRoot,
      relativePath,
      { optional: true, role: "staged" },
    );
    const repository = await inspectManagedComparisonFile(
      resolvedRepositoryRoot,
      relativePath,
      { optional: true, role: "repository" },
    );
    if (
      staged === undefined ||
      repository === undefined ||
      staged.source !== repository.source
    ) {
      changedPaths.add(relativePath);
    }
  }
  return Object.freeze(sortedStrings(changedPaths));
}

function validateReadOnlyMode(mode) {
  if (mode !== "preview" && mode !== "check") {
    throw invalidRunnerPath(
      typeof mode === "string" ? mode : "<mode>",
      "read-only RuleSync mode must be preview or check",
    );
  }
}

function defaultReadOnlyReporter(line) {
  process.stdout.write(`${line}\n`);
}

function staleOutput(paths) {
  const error = new Error(
    `Detected stale RuleSync managed output: ${paths.join(", ")}`,
  );
  error.name = "RuleSyncStaleOutputError";
  error.kind = "stale-output";
  error.path = ".";
  error.paths = Object.freeze([...paths]);
  error.detail = `stale managed paths: ${paths.join(", ")}`;
  return trustRunnerFailure(error);
}

async function evaluateReadOnlyRuleSyncMode({
  contract,
  mode,
  outputRoot,
  report = defaultReadOnlyReporter,
  repositoryRoot = defaultRepositoryRoot,
} = {}) {
  validateReadOnlyMode(mode);
  if (typeof report !== "function") {
    throw invalidRunnerPath(
      "<reporter>",
      "read-only RuleSync reporter must be a function",
    );
  }
  const changedPaths = await compareStagedOutputs({
    contract,
    outputRoot,
    repositoryRoot,
  });
  for (const relativePath of changedPaths) {
    report(`${mode}: ${relativePath}`);
  }
  if (mode === "check" && changedPaths.length > 0) {
    throw staleOutput(changedPaths);
  }
  return Object.freeze({
    changedPaths,
    mode,
    promoted: false,
  });
}

async function runReadOnlyRuleSyncMode({
  mode,
  report = defaultReadOnlyReporter,
  repositoryRoot = defaultRepositoryRoot,
  temporaryParent = tmpdir(),
} = {}) {
  validateReadOnlyMode(mode);
  const staged = await runStagedRuleSync({ repositoryRoot, temporaryParent });
  try {
    return await evaluateReadOnlyRuleSyncMode({
      mode,
      outputRoot: staged.outputRoot,
      report,
      repositoryRoot: staged.repositoryRoot,
    });
  } finally {
    await staged.cleanup();
  }
}

async function inspectPromotionEntry(
  root,
  relativePath,
  { optional = false, role },
) {
  const absolutePath = resolveContainedPath(
    root,
    relativePath,
    `${role} promotion path`,
  );
  let stats;
  try {
    stats = await lstat(absolutePath);
  } catch (error) {
    if (optional && isMissingFilesystemError(error)) {
      return undefined;
    }
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `${role} promotion path cannot be inspected: ${sanitizeDiagnosticText(detail, "filesystem inspection failed")}`,
    );
  }
  if (stats.isSymbolicLink()) {
    throw invalidOutput(
      relativePath,
      `${role} promotion path must not be a symbolic link`,
    );
  }
  const type = stats.isDirectory()
    ? "directory"
    : stats.isFile()
      ? "file"
      : undefined;
  if (type === undefined) {
    throw invalidOutput(
      relativePath,
      `${role} promotion path must be a regular file or directory`,
    );
  }
  let resolvedPath;
  try {
    resolvedPath = await realpath(absolutePath);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw invalidOutput(
      relativePath,
      `${role} promotion path cannot be resolved: ${sanitizeDiagnosticText(detail, "path resolution failed")}`,
    );
  }
  if (!isPathWithinRoot(root, resolvedPath)) {
    throw invalidOutput(
      relativePath,
      `${role} promotion path resolves outside its approved root`,
    );
  }
  return Object.freeze({ absolutePath: resolvedPath, type });
}

async function collectManagedPromotionDirectories(root, contract, role) {
  const directories = [];
  for (const namespaceRoot of Object.keys(contract.managedSkillPrefixes)) {
    await collectManagedNamespaceFiles(root, contract, namespaceRoot, role);
    const namespacePath = resolveContainedPath(
      root,
      namespaceRoot,
      `${role} managed skill namespace`,
    );
    let entries;
    try {
      entries = await readdir(namespacePath, { withFileTypes: true });
    } catch (error) {
      if (isMissingFilesystemError(error)) {
        continue;
      }
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        namespaceRoot,
        `${role} managed skill namespace cannot be listed for promotion: ${sanitizeDiagnosticText(detail, "filesystem listing failed")}`,
      );
    }
    entries.sort((left, right) =>
      left.name === right.name ? 0 : left.name < right.name ? -1 : 1,
    );
    for (const entry of entries) {
      if (!isManagedSkillDirectory(contract, namespaceRoot, entry.name)) {
        continue;
      }
      const relativePath = `${namespaceRoot}/${entry.name}`;
      const inspected = await inspectPromotionEntry(root, relativePath, {
        role,
      });
      if (inspected.type !== "directory") {
        throw invalidOutput(
          relativePath,
          `${role} managed skill promotion path must be a directory`,
        );
      }
      directories.push(relativePath);
    }
  }
  return sortedStrings(directories);
}

function promotionParentPaths(relativePaths) {
  const parents = new Set();
  for (const relativePath of relativePaths) {
    let parent = dirname(relativePath).replaceAll("\\", "/");
    while (parent !== "." && parent !== "") {
      parents.add(parent);
      parent = dirname(parent).replaceAll("\\", "/");
    }
  }
  return [...parents].sort((left, right) => {
    const depth = (path) => path.split("/").length;
    return depth(left) - depth(right) || left.localeCompare(right);
  });
}

async function inspectPromotionParents(repositoryRoot, relativePaths) {
  const parents = [];
  for (const relativePath of promotionParentPaths(relativePaths)) {
    const absolutePath = resolveContainedPath(
      repositoryRoot,
      relativePath,
      "promotion parent",
    );
    let stats;
    try {
      stats = await lstat(absolutePath);
    } catch (error) {
      if (isMissingFilesystemError(error)) {
        parents.push(
          Object.freeze({ absolutePath, existed: false, relativePath }),
        );
        continue;
      }
      const detail = error instanceof Error ? error.message : String(error);
      throw invalidOutput(
        relativePath,
        `promotion parent cannot be inspected: ${sanitizeDiagnosticText(detail, "filesystem inspection failed")}`,
      );
    }
    if (stats.isSymbolicLink() || !stats.isDirectory()) {
      throw invalidOutput(
        relativePath,
        "promotion parent must be a regular directory and not a symbolic link",
      );
    }
    const resolvedParent = await realpath(absolutePath);
    if (!isPathWithinRoot(repositoryRoot, resolvedParent)) {
      throw invalidOutput(
        relativePath,
        "promotion parent resolves outside the repository root",
      );
    }
    parents.push(
      Object.freeze({
        absolutePath: resolvedParent,
        existed: true,
        relativePath,
      }),
    );
  }
  return Object.freeze(parents);
}

async function createManagedPromotionPlan({
  changedPaths,
  contract,
  outputRoot,
  repositoryRoot,
}) {
  const [stagedDirectories, repositoryDirectories] = await Promise.all([
    collectManagedPromotionDirectories(outputRoot, contract, "staged"),
    collectManagedPromotionDirectories(repositoryRoot, contract, "repository"),
  ]);
  const stagedDirectorySet = new Set(stagedDirectories);
  const repositoryDirectorySet = new Set(repositoryDirectories);
  const resultPaths = new Set(changedPaths);
  const planPaths = new Set();

  for (const relativePath of changedPaths) {
    if (contract.managedFiles.includes(relativePath)) {
      planPaths.add(relativePath);
      continue;
    }
    let matched = false;
    for (const namespaceRoot of Object.keys(contract.managedSkillPrefixes)) {
      const prefix = `${namespaceRoot}/`;
      if (!relativePath.startsWith(prefix)) {
        continue;
      }
      const [directoryName] = relativePath.slice(prefix.length).split("/");
      if (
        directoryName &&
        isManagedSkillDirectory(contract, namespaceRoot, directoryName)
      ) {
        planPaths.add(`${namespaceRoot}/${directoryName}`);
        matched = true;
        break;
      }
    }
    if (!matched) {
      throw invalidOutput(
        relativePath,
        "changed path is outside the declared managed promotion contract",
      );
    }
  }

  for (const relativePath of sortedStrings(
    new Set([...stagedDirectories, ...repositoryDirectories]),
  )) {
    if (
      stagedDirectorySet.has(relativePath) ===
      repositoryDirectorySet.has(relativePath)
    ) {
      continue;
    }
    planPaths.add(relativePath);
    if (
      !changedPaths.some(
        (changedPath) =>
          changedPath === relativePath ||
          changedPath.startsWith(`${relativePath}/`),
      )
    ) {
      resultPaths.add(relativePath);
    }
  }

  const entries = [];
  for (const relativePath of sortedStrings(planPaths)) {
    const staged = await inspectPromotionEntry(outputRoot, relativePath, {
      optional: true,
      role: "staged",
    });
    const repository = await inspectPromotionEntry(
      repositoryRoot,
      relativePath,
      { optional: true, role: "repository" },
    );
    const isManagedFile = contract.managedFiles.includes(relativePath);
    if (isManagedFile && (staged === undefined || staged.type !== "file")) {
      throw invalidOutput(
        relativePath,
        "staged managed root output must be a regular file before promotion",
      );
    }
    if (!isManagedFile && staged !== undefined && staged.type !== "directory") {
      throw invalidOutput(
        relativePath,
        "staged managed skill output must be a directory before promotion",
      );
    }
    entries.push(
      Object.freeze({
        destinationPath: resolveContainedPath(
          repositoryRoot,
          relativePath,
          "managed promotion destination",
        ),
        relativePath,
        repository,
        staged,
      }),
    );
  }
  const parents = await inspectPromotionParents(
    repositoryRoot,
    entries.map((entry) => entry.relativePath),
  );
  return Object.freeze({
    changedPaths: Object.freeze(sortedStrings(resultPaths)),
    entries: Object.freeze(entries),
    parents,
  });
}

async function copyPromotionTree(sourcePath, destinationPath, relativePath) {
  const stats = await lstat(sourcePath);
  if (stats.isSymbolicLink()) {
    throw invalidOutput(
      relativePath,
      "managed promotion source must not contain symbolic links",
    );
  }
  if (stats.isDirectory()) {
    await mkdir(destinationPath, { recursive: true });
    const entries = await readdir(sourcePath, { withFileTypes: true });
    entries.sort((left, right) =>
      left.name === right.name ? 0 : left.name < right.name ? -1 : 1,
    );
    for (const entry of entries) {
      await copyPromotionTree(
        join(sourcePath, entry.name),
        join(destinationPath, entry.name),
        `${relativePath}/${entry.name}`,
      );
    }
    return;
  }
  if (!stats.isFile()) {
    throw invalidOutput(
      relativePath,
      "managed promotion source must contain only regular files and directories",
    );
  }
  await mkdir(dirname(destinationPath), { recursive: true });
  await copyFile(sourcePath, destinationPath, constants.COPYFILE_EXCL);
}

function validatePromotionFaults(faults, plan) {
  if (faults === undefined) {
    return Object.freeze({});
  }
  if (!isRecord(faults)) {
    throw invalidRunnerPath(
      "<promotion-faults>",
      "test-only promotion faults must be an object",
    );
  }
  const keys = Object.keys(faults).sort();
  const allowedKeys = ["failPromotion", "failRollback", "path"];
  if (keys.some((key) => !allowedKeys.includes(key))) {
    throw invalidRunnerPath(
      "<promotion-faults>",
      "test-only promotion faults contain an unsupported field",
    );
  }
  const allowedPromotionFailures = ["copy", "interruption", "verification"];
  if (
    faults.failPromotion !== undefined &&
    !allowedPromotionFailures.includes(faults.failPromotion)
  ) {
    throw invalidRunnerPath(
      "<promotion-faults>",
      "test-only promotion failure must be copy, interruption, or verification",
    );
  }
  if (
    faults.failRollback !== undefined &&
    typeof faults.failRollback !== "boolean"
  ) {
    throw invalidRunnerPath(
      "<promotion-faults>",
      "test-only rollback failure must be a boolean",
    );
  }
  if (
    faults.failPromotion === "copy" ||
    faults.failPromotion === "interruption"
  ) {
    assertRunnerRelativePath(faults.path, "test-only promotion failure path");
    if (!plan.entries.some((entry) => entry.relativePath === faults.path)) {
      throw invalidRunnerPath(
        faults.path,
        "test-only promotion failure path is not in the managed promotion plan",
      );
    }
  } else if (faults.path !== undefined) {
    throw invalidRunnerPath(
      faults.path,
      "test-only promotion failure path is only valid for copy or interruption failures",
    );
  }
  return Object.freeze({
    failPromotion: faults.failPromotion,
    failRollback: faults.failRollback === true,
    path: faults.path,
  });
}

function injectedPromotionFailure(kind, relativePath) {
  const error = new Error(
    kind === "copy"
      ? `Injected promotion copy failure at ${relativePath}`
      : kind === "interruption"
        ? `Injected interruption-like failure during promotion at ${relativePath}`
        : "Injected post-promotion verification failure",
  );
  error.name = "RuleSyncPromotionTestFailure";
  error.testPromotionFailure = kind;
  return error;
}

function promotionOperationFailure(detail, error) {
  const failure = new Error(detail, { cause: error });
  failure.name = "RuleSyncPromotionOperationError";
  failure.promotionOperationDetail = detail;
  return failure;
}

function rollbackOperationFailure(detail, error) {
  const failure = new Error(detail, { cause: error });
  failure.name = "RuleSyncRollbackOperationError";
  failure.rollbackOperationDetail = detail;
  return failure;
}

function promotionFailureDetail(error) {
  if (error?.testPromotionFailure === "copy") {
    return sanitizeDiagnosticText(error.message, "promotion copy failure");
  }
  if (error?.testPromotionFailure === "interruption") {
    return sanitizeDiagnosticText(
      error.message,
      "interruption-like promotion failure",
    );
  }
  if (error?.testPromotionFailure === "verification") {
    return "Injected post-promotion verification failure";
  }
  if (typeof error?.promotionOperationDetail === "string") {
    return sanitizeDiagnosticText(
      error.promotionOperationDetail,
      "managed-output promotion operation failed",
    );
  }
  if (error?.kind === "invalid-output" || error?.kind === "invalid-contract") {
    return sanitizeDiagnosticText(
      `${error.path}: ${error.detail}`,
      "managed-output promotion validation failed",
    );
  }
  const code =
    error && typeof error === "object" && typeof error.code === "string"
      ? ` (${error.code})`
      : "";
  return `managed filesystem operation failed${code}`;
}

function managedPromotionFailure(detail, { repositoryRestored = true } = {}) {
  const safeDetail = sanitizeDiagnosticText(
    detail,
    "managed-output promotion failed",
  );
  const error = new Error(
    repositoryRestored
      ? `RuleSync managed-output promotion failed and repository state was restored: ${safeDetail}`
      : `RuleSync managed-output promotion failed before repository writes; repository state is unchanged: ${safeDetail}`,
  );
  error.name = "RuleSyncPromotionError";
  error.kind = "promotion-failed";
  error.detail = safeDetail;
  return trustRunnerFailure(error);
}

function managedRollbackFailure(promotionDetail, rollbackDetail, backupPath) {
  const safePromotionDetail = sanitizeDiagnosticText(
    promotionDetail,
    "managed-output promotion failed",
  );
  const safeRollbackDetail = sanitizeDiagnosticText(
    rollbackDetail,
    "managed-output rollback failed",
  );
  const error = new Error(
    `RuleSync managed-output promotion and rollback failed; manual recovery is required from backup ${backupPath}: ${safeRollbackDetail}`,
  );
  error.name = "RuleSyncRollbackError";
  error.kind = "rollback-failed";
  error.detail = safeRollbackDetail;
  error.promotionDetail = safePromotionDetail;
  error.rollbackDetail = safeRollbackDetail;
  error.backupPath = backupPath;
  return trustRunnerFailure(error);
}

async function createPromotionBackup({
  plan,
  repositoryRoot,
  temporaryParent,
}) {
  const backupRoot = await mkdtemp(
    join(temporaryParent, "habena-rulesync-backup-"),
  );
  const backupFilesRoot = join(backupRoot, "managed");
  const manifest = {
    entries: plan.entries.map((entry) => ({
      path: entry.relativePath,
      state: entry.repository === undefined ? "absent" : "present",
      type: entry.repository?.type,
    })),
    parents: plan.parents.map((parent) => ({
      path: parent.relativePath,
      state: parent.existed ? "present" : "absent",
    })),
    repositoryRoot,
    version: 1,
  };
  try {
    for (const entry of plan.entries) {
      if (entry.repository === undefined) {
        continue;
      }
      await copyPromotionTree(
        entry.repository.absolutePath,
        resolveContainedPath(
          backupFilesRoot,
          entry.relativePath,
          "managed promotion backup",
        ),
        entry.relativePath,
      );
    }
    await writeFile(
      join(backupRoot, "manifest.json"),
      `${JSON.stringify(manifest, null, 2)}\n`,
      { encoding: "utf8", flag: "wx" },
    );
  } catch (error) {
    await rm(backupRoot, { force: true, recursive: true });
    throw error;
  }
  return Object.freeze({ backupFilesRoot, backupRoot });
}

async function restorePromotionPlan({ backup, faults, plan }) {
  let rollbackFaultInjected = false;
  for (const entry of [...plan.entries].reverse()) {
    if (faults.failRollback && !rollbackFaultInjected) {
      rollbackFaultInjected = true;
      const error = new Error(
        `Injected rollback failure while restoring ${entry.relativePath}`,
      );
      error.name = "RuleSyncRollbackTestFailure";
      error.testRollbackFailure = true;
      throw error;
    }
    try {
      await rm(entry.destinationPath, { force: true, recursive: true });
      if (entry.repository === undefined) {
        continue;
      }
      await copyPromotionTree(
        resolveContainedPath(
          backup.backupFilesRoot,
          entry.relativePath,
          "managed promotion restore source",
        ),
        entry.destinationPath,
        entry.relativePath,
      );
    } catch (error) {
      const code =
        error && typeof error === "object" && typeof error.code === "string"
          ? ` (${error.code})`
          : "";
      throw rollbackOperationFailure(
        `rollback failure while restoring ${entry.relativePath}${code}`,
        error,
      );
    }
  }

  for (const parent of [...plan.parents].reverse()) {
    if (parent.existed) {
      continue;
    }
    try {
      await rmdir(parent.absolutePath);
    } catch (error) {
      if (!isMissingFilesystemError(error)) {
        const code =
          error && typeof error === "object" && typeof error.code === "string"
            ? ` (${error.code})`
            : "";
        throw rollbackOperationFailure(
          `rollback failure while removing initially absent parent ${parent.relativePath}${code}`,
          error,
        );
      }
    }
  }
}

async function promoteValidatedStage({
  changedPaths,
  contract,
  faults,
  outputRoot,
  report,
  repositoryRoot,
  temporaryParent,
}) {
  const plan = await createManagedPromotionPlan({
    changedPaths,
    contract,
    outputRoot,
    repositoryRoot,
  });
  if (plan.changedPaths.length === 0) {
    return Object.freeze({
      changedPaths: plan.changedPaths,
      mode: "generate",
      promoted: false,
    });
  }
  const safeFaults = validatePromotionFaults(faults, plan);
  if (report !== undefined) {
    if (typeof report !== "function") {
      throw invalidRunnerPath(
        "<reporter>",
        "generate RuleSync reporter must be a function",
      );
    }
    for (const relativePath of plan.changedPaths) {
      report(`generate: ${relativePath}`);
    }
  }
  let backup;
  try {
    backup = await createPromotionBackup({
      plan,
      repositoryRoot,
      temporaryParent,
    });
  } catch (error) {
    const code =
      error && typeof error === "object" && typeof error.code === "string"
        ? ` (${error.code})`
        : "";
    throw managedPromotionFailure(
      `managed backup failed before repository writes${code}`,
      { repositoryRestored: false },
    );
  }
  let promotionError;
  try {
    for (const entry of plan.entries) {
      try {
        await rm(entry.destinationPath, { force: true, recursive: true });
        if (
          safeFaults.failPromotion === "interruption" &&
          safeFaults.path === entry.relativePath
        ) {
          throw injectedPromotionFailure("interruption", entry.relativePath);
        }
        if (entry.staged === undefined) {
          continue;
        }
        if (
          safeFaults.failPromotion === "copy" &&
          safeFaults.path === entry.relativePath
        ) {
          throw injectedPromotionFailure("copy", entry.relativePath);
        }
        await copyPromotionTree(
          entry.staged.absolutePath,
          entry.destinationPath,
          entry.relativePath,
        );
      } catch (error) {
        if (error?.testPromotionFailure !== undefined) {
          throw error;
        }
        const code =
          error && typeof error === "object" && typeof error.code === "string"
            ? ` (${error.code})`
            : "";
        throw promotionOperationFailure(
          `promotion copy failed for ${entry.relativePath}${code}`,
          error,
        );
      }
    }
    if (safeFaults.failPromotion === "verification") {
      throw injectedPromotionFailure("verification", ".");
    }
    const verificationChanges = await compareStagedOutputs({
      contract,
      outputRoot,
      repositoryRoot,
    });
    const [stagedDirectories, repositoryDirectories] = await Promise.all([
      collectManagedPromotionDirectories(outputRoot, contract, "staged"),
      collectManagedPromotionDirectories(
        repositoryRoot,
        contract,
        "repository",
      ),
    ]);
    if (
      verificationChanges.length > 0 ||
      !semanticallyEqual(stagedDirectories, repositoryDirectories)
    ) {
      const paths = sortedStrings(
        new Set([
          ...verificationChanges,
          ...stagedDirectories.filter(
            (path) => !repositoryDirectories.includes(path),
          ),
          ...repositoryDirectories.filter(
            (path) => !stagedDirectories.includes(path),
          ),
        ]),
      );
      throw promotionOperationFailure(
        `post-promotion verification reported managed differences: ${paths.join(", ")}`,
      );
    }
    await rm(backup.backupRoot, { recursive: true });
    return Object.freeze({
      changedPaths: plan.changedPaths,
      mode: "generate",
      promoted: true,
    });
  } catch (error) {
    promotionError = error;
  }

  const promotionDetail = promotionFailureDetail(promotionError);
  try {
    await restorePromotionPlan({ backup, faults: safeFaults, plan });
    await rm(backup.backupRoot, { recursive: true });
  } catch (rollbackError) {
    const rollbackDetail = rollbackError?.testRollbackFailure
      ? sanitizeDiagnosticText(rollbackError.message, "rollback failure")
      : typeof rollbackError?.rollbackOperationDetail === "string"
        ? sanitizeDiagnosticText(
            rollbackError.rollbackOperationDetail,
            "rollback failure",
          )
        : promotionFailureDetail(rollbackError);
    throw managedRollbackFailure(
      promotionDetail,
      rollbackDetail,
      backup.backupRoot,
    );
  }
  throw managedPromotionFailure(promotionDetail);
}

async function promoteValidatedStageForTest({
  contract,
  faults,
  outputRoot,
  repositoryRoot = defaultRepositoryRoot,
  temporaryParent = tmpdir(),
} = {}) {
  const managedContract = contract ?? (await loadManagedContract());
  const resolvedRepositoryRoot = await resolveRepositoryRoot(repositoryRoot);
  const resolvedTemporaryParent = await resolveTemporaryParent(temporaryParent);
  assertTemporaryParentOutsideRepository(
    resolvedRepositoryRoot,
    resolvedTemporaryParent,
    temporaryParent,
  );
  const resolvedOutputRoot = await resolveStagedRoot(
    outputRoot,
    resolvedRepositoryRoot,
  );
  const changedPaths = await compareStagedOutputs({
    contract: managedContract,
    outputRoot: resolvedOutputRoot,
    repositoryRoot: resolvedRepositoryRoot,
  });
  return promoteValidatedStage({
    changedPaths,
    contract: managedContract,
    faults,
    outputRoot: resolvedOutputRoot,
    repositoryRoot: resolvedRepositoryRoot,
    temporaryParent: resolvedTemporaryParent,
  });
}

async function runGenerateRuleSyncMode({
  report = defaultReadOnlyReporter,
  repositoryRoot = defaultRepositoryRoot,
  temporaryParent = tmpdir(),
} = {}) {
  if (typeof report !== "function") {
    throw invalidRunnerPath(
      "<reporter>",
      "generate RuleSync reporter must be a function",
    );
  }
  const staged = await runStagedRuleSync({ repositoryRoot, temporaryParent });
  try {
    const contract = await loadManagedContract();
    const changedPaths = await compareStagedOutputs({
      contract,
      outputRoot: staged.outputRoot,
      repositoryRoot: staged.repositoryRoot,
    });
    const resolvedTemporaryParent =
      await resolveTemporaryParent(temporaryParent);
    assertTemporaryParentOutsideRepository(
      staged.repositoryRoot,
      resolvedTemporaryParent,
      temporaryParent,
    );
    const result = await promoteValidatedStage({
      changedPaths,
      contract,
      outputRoot: staged.outputRoot,
      report,
      repositoryRoot: staged.repositoryRoot,
      temporaryParent: resolvedTemporaryParent,
    });
    return result;
  } finally {
    await staged.cleanup();
  }
}

function writeCliLine(stream, line) {
  stream.write(
    `${sanitizeDiagnosticTextSafely(line, "RuleSync output unavailable")}\n`,
  );
}

function isErrorSafely(value) {
  try {
    return value instanceof Error;
  } catch {
    return false;
  }
}

function readStringPropertySafely(value, property) {
  try {
    const candidate = value[property];
    return typeof candidate === "string" ? candidate : undefined;
  } catch {
    return undefined;
  }
}

const cliFailureDescriptions = Object.freeze({
  "invalid-contract": "RuleSync contract or project path validation failed",
  "invalid-output": "RuleSync generated-output validation failed",
  "promotion-failed": "RuleSync managed-output promotion failed",
  "rollback-failed":
    "RuleSync managed-output promotion and rollback failed; manual recovery is required",
  "rulesync-diagnostic": "RuleSync canonical conversion validation failed",
  "stale-output": "RuleSync managed outputs are stale",
});

function cliFailureKind(error) {
  if (!isErrorSafely(error) || !trustedRunnerFailures.has(error)) {
    return "unexpected-error";
  }
  const candidate = readStringPropertySafely(error, "kind");
  return candidate !== undefined && candidate in cliFailureDescriptions
    ? candidate
    : "unexpected-error";
}

function sanitizeDiagnosticTextSafely(value, fallback) {
  if (typeof value !== "string") {
    return fallback;
  }
  return sanitizeDiagnosticText(value, fallback);
}

function cliFailureMessage(error, kind) {
  if (kind === "unexpected-error") {
    return "unexpected RuleSync failure; inspect the command inputs and rerun validation";
  }
  const context = [
    ["detail", "detail"],
    ["path", "path"],
    ["target", "target"],
    ["item", "item"],
    ["context", "configContext"],
    ["promotion", "promotionDetail"],
    ["rollback", "rollbackDetail"],
    ["backup", "backupPath"],
  ]
    .map(([label, property]) => [
      label,
      readStringPropertySafely(error, property),
    ])
    .filter(([, value]) => value !== undefined && value.length > 0)
    .map(
      ([label, value]) =>
        `${label}: ${sanitizeDiagnosticTextSafely(value, "unavailable")}`,
    );
  const description = cliFailureDescriptions[kind];
  return context.length === 0
    ? description
    : sanitizeDiagnosticTextSafely(
        `${description} [${context.join("; ")}]`,
        description,
      );
}

async function runRuleSyncCli({
  args = process.argv.slice(2),
  runGenerate = runGenerateRuleSyncMode,
  runReadOnly = runReadOnlyRuleSyncMode,
  stderr = process.stderr,
  stdout = process.stdout,
} = {}) {
  if (
    !Array.isArray(args) ||
    args.length !== 1 ||
    !["preview", "check", "generate"].includes(args[0])
  ) {
    writeCliLine(
      stderr,
      "Usage: node tooling/rulesync/runner.mjs <preview|check|generate>",
    );
    return 2;
  }

  const mode = args[0];
  const report = (line) => writeCliLine(stdout, line);
  try {
    const result =
      mode === "generate"
        ? await runGenerate({ report })
        : await runReadOnly({ mode, report });

    if (result.changedPaths.length === 0) {
      writeCliLine(stdout, `RuleSync ${mode}: managed outputs are current.`);
    } else if (mode === "preview") {
      writeCliLine(
        stdout,
        `RuleSync preview: ${result.changedPaths.length} managed path(s) would change.`,
      );
    } else {
      writeCliLine(
        stdout,
        `RuleSync generate: promoted ${result.changedPaths.length} managed path(s).`,
      );
    }
    return 0;
  } catch (error) {
    const failureKind = cliFailureKind(error);
    writeCliLine(
      stderr,
      `RuleSync ${mode} failed (${failureKind}): ${cliFailureMessage(error, failureKind)}`,
    );
    return 1;
  }
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
  process.exitCode = await runRuleSyncCli();
}

export {
  compareStagedOutputs,
  createCodexStagedSeed,
  createIsolatedCanonicalInput,
  loadManagedContract,
  parseRuleSyncDocument,
  resolveContainedPath,
  resolveRepositoryRoot,
  evaluateReadOnlyRuleSyncMode,
  promoteValidatedStageForTest,
  runOfflineGuardPrototypeSpawnProbeForTest,
  runRuleSyncCli,
  runGenerateRuleSyncMode,
  runOfflineGuardSelfProbeForTest,
  runReadOnlyRuleSyncMode,
  runStagedRuleSync,
  validateStagedArtifacts,
  validateStagedNativeSyntax,
  validateStagedSemantics,
};
