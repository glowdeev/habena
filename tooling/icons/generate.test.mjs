import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { basename } from "node:path";
import test from "node:test";
import ts from "typescript";

import { convertIcon, generateIcons } from "./generate.mjs";
import { iconNames } from "./manifest.mjs";

const source = `import type { SVGProps } from "react";
function IconExample(props: SVGProps<SVGSVGElement>) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Example" focusable="false" {...props}>
    <g><path d="M1 2L3 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></g>
  </svg>;
}
export { IconExample };`;

test("converts geometry to native primitives and exposes native sizing and accessibility", async () => {
  const output = await convertIcon(source, "IconExample", "example.tsx");
  assert.match(output, /import Svg, \{ G, Path \} from "react-native-svg"/);
  assert.match(output, /size = 24/);
  assert.match(output, /width=\{size\}/);
  assert.match(output, /height=\{size\}/);
  assert.match(output, /accessible=\{Boolean\(props.accessibilityLabel\)\}/);
  assert.match(
    output,
    /importantForAccessibility=\{props.accessibilityLabel \? "auto" : "no"\}/,
  );
  assert.match(output, /d="M1 2L3 4"/);
  assert.match(output, /stroke="currentColor"/);
  assert.doesNotMatch(
    output,
    /SVGSVGElement|SVGProps|xmlns|aria-label|focusable|<svg|<path/,
  );
  assert.ok(output.indexOf("{...props}") > output.indexOf("width={size}"));
});

test("preserves multicolor artwork and per-instance clip IDs", async () => {
  const path = "packages/ui/src/icons/social/IconSocialButtonGoogle.tsx";
  const google = await readFile(
    new URL(`../../${path}`, import.meta.url),
    "utf8",
  );
  const output = await convertIcon(google, "IconSocialButtonGoogle", path);
  assert.match(output, /const id = useId\(\)/);
  assert.match(output, /<ClipPath id=\{`\$\{id\}-clip`\}/);
  assert.match(output, /clipPath=\{`url\(#\$\{id\}-clip\)`\}/);
  for (const color of ["#4285F4", "#34A853", "#FBBC04", "#EA4335"]) {
    assert.ok(output.includes(`fill="${color}"`));
  }
  const sourcePaths = [...google.matchAll(/d="([^"]+)"/g)].map(
    (match) => match[1],
  );
  const outputPaths = [...output.matchAll(/d="([^"]+)"/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(outputPaths, sourcePaths);
});

test("fails closed for unsupported DOM elements and source shape changes", async () => {
  await assert.rejects(
    convertIcon(
      source
        .replace("<g>", "<foreignObject>")
        .replace("</g>", "</foreignObject>"),
      "IconExample",
      "bad.tsx",
    ),
    /Unsupported SVG element/,
  );
  await assert.rejects(
    convertIcon(
      source.replace('strokeWidth="1.5"', "onClick={() => null}"),
      "IconExample",
      "bad.tsx",
    ),
    /Unsupported SVG attribute/,
  );
  await assert.rejects(
    convertIcon(source, "MissingIcon", "bad.tsx"),
    /Expected one function/,
  );
});

test("all selected native icons exactly match current library artwork", async () => {
  await generateIcons({ check: true });
});

test("preserves every selected icon's SVG drawing attributes and element order", async () => {
  const directory = new URL("../../packages/ui/src/icons/", import.meta.url);
  const files = await readdir(directory, { recursive: true });
  const platformAttributes = new Set([
    "width",
    "height",
    "xmlns",
    "role",
    "aria-label",
    "focusable",
    "accessible",
    "accessibilityRole",
    "importantForAccessibility",
  ]);
  const printer = ts.createPrinter();

  function drawing(source) {
    const parsed = ts.createSourceFile(
      "icon.tsx",
      source,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const nodes = [];
    function visit(node) {
      if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
        const tag = node.tagName
          .getText(parsed)
          .replace(/^./, (letter) => letter.toLowerCase());
        const attributes = node.attributes.properties
          .filter(ts.isJsxAttribute)
          .filter(
            (attribute) =>
              tag !== "svg" ||
              !platformAttributes.has(attribute.name.getText(parsed)),
          )
          .map((attribute) => {
            const value = attribute.initializer;
            return [
              attribute.name.getText(parsed),
              value && ts.isStringLiteral(value)
                ? value.text
                : value && ts.isJsxExpression(value) && value.expression
                  ? printer.printNode(
                      ts.EmitHint.Expression,
                      value.expression,
                      parsed,
                    )
                  : null,
            ];
          });
        nodes.push([tag, attributes]);
      }
      ts.forEachChild(node, visit);
    }
    visit(parsed);
    return nodes;
  }

  for (const name of iconNames) {
    const path = files.find((file) => basename(file) === `${name}.tsx`);
    assert.ok(path, name);
    const web = await readFile(
      new URL(path.replaceAll("\\", "/"), directory),
      "utf8",
    );
    const native = await readFile(
      new URL(
        `../../apps/expo/src/components/icons/${name}.tsx`,
        import.meta.url,
      ),
      "utf8",
    );
    assert.deepEqual(drawing(native), drawing(web), name);
  }
});
