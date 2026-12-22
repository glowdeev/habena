import { expect, it } from "vitest";

import { cn } from "./cn";

it("keeps a token font size next to a token text colour", () => {
  expect(cn("text-typography-font-size-md", "text-semantic-fg-base")).toBe(
    "text-typography-font-size-md text-semantic-fg-base",
  );
});

it("lets a later token class override an earlier one of the same kind", () => {
  expect(cn("gap-space-2", "gap-space-4")).toBe("gap-space-4");
  expect(cn("size-size-md", "size-size-lg")).toBe("size-size-lg");
  expect(cn("p-4", "p-space-6")).toBe("p-space-6");
  expect(cn("rounded-corner-radius-md", "rounded-corner-radius-full")).toBe(
    "rounded-corner-radius-full",
  );
  expect(
    cn("text-typography-font-size-sm", "text-typography-font-size-lg"),
  ).toBe("text-typography-font-size-lg");
  expect(
    cn(
      "font-typography-font-weight-regular",
      "font-typography-font-weight-bold",
    ),
  ).toBe("font-typography-font-weight-bold");
});

it("lets a later token colour override an earlier one", () => {
  expect(cn("text-semantic-fg-base", "text-semantic-accent-bold")).toBe(
    "text-semantic-accent-bold",
  );
  expect(cn("bg-semantic-bg-surface", "bg-semantic-accent-subtle")).toBe(
    "bg-semantic-accent-subtle",
  );
});

it("keeps a line height when a font size follows it", () => {
  expect(cn("leading-[1.2]", "text-typography-font-size-lg")).toBe(
    "leading-[1.2] text-typography-font-size-lg",
  );
});

it("keeps a border colour next to a stroke width token", () => {
  expect(cn("border-semantic-border-subtle", "border-stroke")).toBe(
    "border-semantic-border-subtle border-stroke",
  );
  expect(cn("border-stroke", "border-stroke-2")).toBe("border-stroke-2");
});
