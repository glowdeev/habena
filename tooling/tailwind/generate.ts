import { readFile, writeFile } from "node:fs/promises";
import { format } from "prettier";

type Value =
  string | number | { alias: string } | { hex: string; alpha: number };
interface Variable {
  name: string;
  type: "COLOR" | "FLOAT" | "STRING";
  values: Record<"Light" | "Dark", Value>;
}
interface Snapshot {
  variables: Variable[];
  lineHeights: Record<string, { style: string; ratio: number }>;
}
const snapshot = JSON.parse(
  await readFile(new URL("figma-variables.json", import.meta.url), "utf8"),
) as Snapshot;
const variables = new Map(
  snapshot.variables.map((variable) => [variable.name, variable]),
);

function cssName(name: string) {
  return name
    .toLowerCase()
    .replace(/[/\s()]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/-$/, "");
}
const names = snapshot.variables.map((variable) => cssName(variable.name));
if (new Set(names).size !== names.length)
  throw new Error("CSS token names collide.");

function color(value: { hex: string; alpha: number }) {
  const rgb = value.hex
    .slice(1)
    .match(/../g)
    ?.map((channel) => parseInt(channel, 16));
  if (rgb?.length !== 3) throw new Error("Invalid color");
  return "rgba(" + rgb.join(", ") + ", " + value.alpha + ")";
}
function runtimeValue(variable: Variable, mode: "Light" | "Dark"): Value {
  const value = variable.values[mode];
  const prefix = "typography/line-height (not available)/";
  if (value !== 0 || !variable.name.startsWith(prefix)) return value;
  // Figma's placeholder variables are zero; the text styles own the real ratios.
  const lineHeight = snapshot.lineHeights[variable.name.slice(prefix.length)];
  if (
    !lineHeight ||
    !Number.isFinite(lineHeight.ratio) ||
    lineHeight.ratio <= 0
  )
    throw new Error("Missing text-style line height: " + variable.name);
  return lineHeight.ratio;
}
function resolve(
  name: string,
  mode: "Light" | "Dark",
  seen = new Set<string>(),
): string | number {
  if (seen.has(name)) throw new Error("Variable alias cycle: " + name);
  const variable = variables.get(name);
  if (!variable) throw new Error("Missing alias target: " + name);
  const value = runtimeValue(variable, mode);
  if (typeof value !== "object") return value;
  if ("hex" in value) return color(value);
  return resolve(value.alias, mode, new Set([...seen, name]));
}
function cssValue(variable: Variable, mode: "Light" | "Dark") {
  const value = runtimeValue(variable, mode);
  if (typeof value === "object") {
    return "alias" in value
      ? "var(--" + cssName(value.alias) + ")"
      : color(value);
  }
  if (typeof value === "number") {
    const unitless =
      variable.name.startsWith("typography/font-weight/") ||
      variable.name.startsWith("typography/line-height");
    // react-native-css 3.0.1 drops plain zero custom-property overrides.
    // Keep the exact zero length while preserving its dark-mode declaration.
    if (value === 0 && !unitless) return "calc(0px)";
    return String(value) + (unitless ? "" : "px");
  }
  return variable.type === "STRING" ? JSON.stringify(value) : value;
}
function declaration(variable: Variable, mode: "Light" | "Dark") {
  return "--" + cssName(variable.name) + ": " + cssValue(variable, mode) + ";";
}
function utilityMapping(variable: Variable): string | undefined {
  const name = cssName(variable.name);
  let key: string;
  if (variable.type === "COLOR") key = "color-" + name;
  else if (variable.name.startsWith("corner-radius/")) key = "radius-" + name;
  else if (variable.name.startsWith("spacing/")) return;
  else if (
    variable.name.startsWith("size/") ||
    variable.name.endsWith("/image-size")
  )
    key = "spacing-" + name;
  else if (variable.name.startsWith("typography/font-family/"))
    key = "font-" + name;
  else if (variable.name.startsWith("typography/font-size/"))
    key = "text-" + name;
  else if (variable.name.startsWith("typography/font-weight/"))
    key = "font-weight-" + name;
  else if (variable.name.startsWith("typography/letter-spacing/"))
    key = "tracking-" + name;
  else return;
  return "--" + key + ": var(--" + name + ");";
}

let css =
  "/* Generated from figma-variables.json by pnpm generate. Keep original keys in the snapshot. */\n";
css +=
  ":root {\n" +
  snapshot.variables.map((v) => declaration(v, "Light")).join("\n");
css +=
  "\n@variant dark {\n" +
  snapshot.variables
    .filter(
      (v) => JSON.stringify(v.values.Light) !== JSON.stringify(v.values.Dark),
    )
    .map((v) => declaration(v, "Dark"))
    .join("\n") +
  "\n}\n}\n";
css +=
  "\n@theme inline {\n" +
  snapshot.variables.map(utilityMapping).filter(Boolean).join("\n");
css += "\n--font-sans: var(--typography-font-family-primary);\n}\n";
// These source keys already use Tailwind's spacing namespace. Register them
// without a self-referencing alias; :root remains the mode-aware authority.
css +=
  "\n@theme {\n" +
  snapshot.variables
    .filter((v) => v.name.startsWith("spacing/"))
    .map((v) => declaration(v, "Light"))
    .join("\n") +
  "\n}\n";
for (const variable of snapshot.variables.filter((v) =>
  v.name.startsWith("stroke/"),
)) {
  const suffix = variable.name.split("/")[1];
  const className = suffix === "none" ? "stroke-none" : suffix;
  css +=
    "\n@utility border-" +
    className +
    " { border-style: solid; border-width: var(--" +
    cssName(variable.name) +
    "); }\n";
}
css +=
  "\n/* Legacy line-height placeholders resolve from the recorded Figma text styles. */\n";

const resolved = Object.fromEntries(
  (["Light", "Dark"] as const).map((mode) => [
    mode.toLowerCase(),
    Object.fromEntries(
      snapshot.variables.map((v) => [v.name, resolve(v.name, mode)]),
    ),
  ]),
);
const ts = [
  "// Generated from figma-variables.json; native APIs use the same source as CSS.",
  "const tokens = " + JSON.stringify(resolved, null, 2) + " as const;",
  "type ThemeMode = keyof typeof tokens;",
  "type TokenName = keyof typeof tokens.light;",
  'function getTokenValue<Name extends TokenName>(name: Name, mode: ThemeMode = "light"): (typeof tokens)[ThemeMode][Name] { return tokens[mode][name]; }',
  "export { getTokenValue, tokens };",
  "export type { ThemeMode, TokenName };",
].join("\n\n");

const outputs = [
  ["global.css", await format(css, { parser: "css" })],
  ["tokens.ts", await format(ts, { parser: "typescript" })],
] as const;
for (const [filename, contents] of outputs) {
  const path = new URL(filename, import.meta.url);
  if (process.argv.includes("--check")) {
    if ((await readFile(path, "utf8")) !== contents)
      throw new Error(
        filename + " differs from the Figma snapshot. Run pnpm generate.",
      );
  } else await writeFile(path, contents);
}
