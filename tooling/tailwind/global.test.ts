import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import tailwind from "@tailwindcss/postcss";
import postcss from "postcss";

import { getTokenValue, tokens } from "@acme/tailwind-config/tokens";

await test("Figma utilities compile with mode-aware values and exact dimensions", async () => {
  const css = await readFile(new URL("global.css", import.meta.url), "utf8");
  assert.match(css, /--global-brand-60:\s*#d83d36/i);
  assert.match(css, /--global-grey-10:\s*#fafafa/i);
  assert.match(css, /--global-grey-100:\s*#1f1f1f/i);
  assert.match(css, /--corner-radius-lg:\s*16px/);
  assert.match(css, /--stroke-stroke:\s*1px/);
  assert.match(css, /--stroke-stroke:\s*calc\(0px\)/);
  assert.match(css, /--typography-line-height-not-available-body:\s*1\.5;/);
  assert.match(css, /--typography-line-height-not-available-heading:\s*1\.2;/);
  const input =
    '@import "tailwindcss" source(none);\n@import "./global.css";\n@source inline("bg-semantic-bg-canvas text-semantic-fg-base font-sans text-typography-font-size-md p-space-4 rounded-corner-radius-lg border-stroke");';
  const result = await postcss([tailwind()]).process(input, {
    from: fileURLToPath(new URL("test-entry.css", import.meta.url)),
  });
  assert.match(result.css, /background-color:\s*var\(--semantic-bg-canvas\)/);
  assert.match(result.css, /font-size:\s*var\(--typography-font-size-md\)/);
  assert.match(result.css, /padding:\s*var\(--spacing-space-4\)/);
  assert.match(result.css, /border-radius:\s*var\(--corner-radius-lg\)/);
  assert.match(result.css, /border-width:\s*var\(--stroke-stroke\)/);
  assert.match(result.css, /prefers-color-scheme:\s*dark/);
  assert.doesNotMatch(
    result.css,
    /line-height:\s*var\(--typography-line-height-not-available/,
  );
});

await test("native tokens retain Figma aliases, modes, fonts and usable text-style line heights", () => {
  assert.equal(Object.keys(tokens.light).length, 174);
  assert.equal(getTokenValue("semantic/accent/moderate"), "#D83D36");
  assert.equal(getTokenValue("semantic/accent/moderate", "dark"), "#D83D36");
  assert.equal(getTokenValue("semantic/bg/surface", "dark"), "#414141");
  assert.equal(getTokenValue("semantic/fg/base", "dark"), "#FFFFFF");
  assert.equal(getTokenValue("stroke/stroke", "dark"), 0);
  assert.equal(getTokenValue("corner-radius/lg"), 16);
  assert.equal(
    getTokenValue("typography/font-family/primary"),
    "Plus Jakarta Sans",
  );
  assert.equal(
    getTokenValue("typography/font-family/secondary"),
    "Plus Jakarta Sans",
  );
  assert.equal(
    getTokenValue("typography/line-height (not available)/body"),
    1.5,
  );
  assert.equal(
    getTokenValue("typography/line-height (not available)/heading"),
    1.2,
  );
  assert.equal(getTokenValue("typography/line-height (not available)/none"), 1);
});
