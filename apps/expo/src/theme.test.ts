import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { PressableProps, TextProps } from "react-native";
import { createElement } from "react";
import { Appearance, Pressable, Text } from "react-native";
import { compile } from "react-native-css/compiler";
import { StyleCollection, useNativeCss } from "react-native-css/native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { compile as compileTailwind } from "tailwindcss";

type MockAppearanceListener = Parameters<
  typeof Appearance.addChangeListener
>[0];

function ThemedPressable(props: PressableProps) {
  return useNativeCss(Pressable, props, [
    { source: "className", target: ["style"] },
  ]);
}

function ThemedText(props: TextProps) {
  return useNativeCss(Text, props, [
    { source: "className", target: ["style"] },
  ]);
}

jest.mock("react-native/Libraries/Utilities/Appearance", () => {
  let colorScheme: "light" | "dark" = "light";
  const listeners = new Set<MockAppearanceListener>();
  return {
    getColorScheme: () => colorScheme,
    setColorScheme: (next: "light" | "dark") => {
      colorScheme = next;
      listeners.forEach((listener) => listener({ colorScheme }));
    },
    addChangeListener: (listener: MockAppearanceListener) => {
      listeners.add(listener);
      return { remove: () => listeners.delete(listener) };
    },
  };
});

test("native theme preserves Figma colors, rounded corners, and mode-aware strokes", () => {
  // Expand only the Tailwind dark directive; the native compiler reads the
  // actual shared custom properties and resolves them into React Native styles.
  const css = readFileSync(
    resolve(__dirname, "../../../tooling/tailwind/global.css"),
    "utf8",
  ).replaceAll("@variant dark", "@media (prefers-color-scheme: dark)");
  const stylesheet = compile(
    css +
      `.figma-probe {
        padding: var(--spacing-space-4);
        font-family: var(--typography-font-family-primary);
        border-width: var(--stroke-stroke);
        border-radius: var(--corner-radius-lg);
        background-color: var(--semantic-bg-canvas);
        color: var(--semantic-fg-base);
      }`,
  ).stylesheet();

  const variables = new Map(stylesheet.vr);
  expect(variables.get("semantic-bg-canvas")).toEqual([
    ["#1f1f1f", [["=", "prefers-color-scheme", "dark"]]],
    ["#fafafa"],
  ]);
  expect(variables.get("semantic-fg-base")).toEqual([
    ["#fff", [["=", "prefers-color-scheme", "dark"]]],
    ["#1f1f1f"],
  ]);
  expect(variables.get("stroke-stroke")).toEqual([
    [[{}, "calc", [0]], [["=", "prefers-color-scheme", "dark"]]],
    [1],
  ]);
  const rule = new Map(stylesheet.s).get("figma-probe")?.[0];
  expect(rule?.d).toEqual(
    expect.arrayContaining([
      {
        padding: 16,
        fontFamily: "Plus Jakarta Sans",
        borderRadius: 16,
      },
    ]),
  );
});

test("semantic classes react to appearance changes and preserve press feedback and inline overrides", async () => {
  const css =
    readFileSync(require.resolve("tailwindcss/theme.css"), "utf8") +
    readFileSync(
      resolve(__dirname, "../../../tooling/tailwind/global.css"),
      "utf8",
    ) +
    "\n@tailwind utilities;";
  const tailwind = await compileTailwind(css);
  const classes = [
    "bg-semantic-bg-canvas",
    "text-semantic-fg-base",
    "active:bg-semantic-bg-muted",
    "border-stroke-2",
    "border-b-[length:var(--stroke-stroke-4)]",
  ];
  StyleCollection.inject(compile(tailwind.build(classes)).stylesheet());

  await act(() => {
    Appearance.setColorScheme("light");
  });
  await render(
    createElement(
      ThemedPressable,
      {
        accessibilityRole: "button",
        accessibilityLabel: "Theme surface",
        className:
          "bg-semantic-bg-canvas active:bg-semantic-bg-muted border-stroke-2 border-b-[length:var(--stroke-stroke-4)]",
      },
      createElement(
        ThemedText,
        { className: "text-semantic-fg-base" },
        "Theme text",
      ),
      createElement(
        ThemedText,
        {
          className: "text-semantic-fg-base",
          style: { color: "#123456" },
        },
        "Explicit color",
      ),
    ),
  );

  const surface = screen.getByRole("button", { name: "Theme surface" });
  expect(surface).toHaveStyle({
    backgroundColor: "#fafafa",
    borderWidth: 2,
    borderBottomWidth: 4,
  });
  expect(screen.getByText("Theme text")).toHaveStyle({ color: "#1f1f1f" });

  await act(() => {
    Appearance.setColorScheme("dark");
  });
  expect(surface).toHaveStyle({
    backgroundColor: "#1f1f1f",
    borderWidth: 0,
    borderBottomWidth: 0,
  });
  expect(screen.getByText("Theme text")).toHaveStyle({ color: "#fff" });
  expect(screen.getByText("Explicit color")).toHaveStyle({ color: "#123456" });

  await fireEvent(surface, "pressIn");
  expect(surface).toHaveStyle({ backgroundColor: "#414141" });
  await fireEvent(surface, "pressOut");
  expect(surface).toHaveStyle({ backgroundColor: "#1f1f1f" });

  await act(() => {
    Appearance.setColorScheme("light");
  });
  expect(surface).toHaveStyle({ backgroundColor: "#fafafa" });
  expect(screen.getByText("Theme text")).toHaveStyle({ color: "#1f1f1f" });
});

test("auth typography and button overrides preserve native dimensions", async () => {
  const css =
    readFileSync(require.resolve("tailwindcss/theme.css"), "utf8") +
    readFileSync(
      resolve(__dirname, "../../../tooling/tailwind/global.css"),
      "utf8",
    ) +
    "\n@tailwind utilities;";
  const tailwind = await compileTailwind(css);
  // Native 3.0.7 drops line-height classes; preserve only that property inline.
  const heading = "text-typography-font-size-2xl text-center";
  const body = "text-typography-font-size-sm";
  const label = "text-typography-font-size-md";
  const button = "self-start self-center! py-space-4 py-0!";
  StyleCollection.inject(
    compile(
      tailwind.build([heading, body, label, button].join(" ").split(" ")),
    ).stylesheet(),
  );

  await render(
    createElement(
      ThemedPressable,
      {
        accessibilityRole: "button",
        accessibilityLabel: "Upload",
        className: button,
      },
      createElement(
        ThemedText,
        { className: heading, style: { lineHeight: 38.4 } },
        "Heading",
      ),
      createElement(
        ThemedText,
        { className: body, style: { lineHeight: 21 } },
        "Body",
      ),
      createElement(
        ThemedText,
        {
          className: label,
          style: { lineHeight: 16, includeFontPadding: false },
        },
        "Label",
      ),
    ),
  );
  expect(screen.getByText("Heading")).toHaveStyle({
    fontSize: 32,
    lineHeight: 38.4,
    textAlign: "center",
  });
  expect(screen.getByText("Body")).toHaveStyle({
    fontSize: 14,
    lineHeight: 21,
  });
  expect(screen.getByText("Label")).toHaveStyle({
    fontSize: 16,
    lineHeight: 16,
  });
  expect(screen.getByRole("button", { name: "Upload" })).toHaveStyle({
    alignSelf: "center",
    paddingBlock: 0,
  });
});
