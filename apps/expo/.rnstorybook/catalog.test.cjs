const assert = require("node:assert/strict");
const { accessSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");

process.chdir(path.resolve(__dirname, ".."));
const { buildIndex } = require("@storybook/react-native/node");

// The catalog must resolve real story files on Windows as well as POSIX.
test("native catalog import paths resolve every indexed story", async () => {
  const index = await buildIndex({ configPath: __dirname });
  const entries = Object.values(index.entries);
  assert.ok(entries.length > 0);

  for (const entry of entries) {
    assert.equal(path.isAbsolute(entry.importPath), false, entry.id);
    assert.doesNotThrow(
      () => accessSync(path.resolve(entry.importPath)),
      `${entry.id}: ${entry.importPath}`,
    );
  }
});
