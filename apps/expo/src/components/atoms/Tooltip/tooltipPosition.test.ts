import { getTooltipPosition } from "./tooltipPosition";

const viewport = { width: 393, height: 852 };
const bubble = { width: 160, height: 60 };

it.each([
  ["right", { x: 340, y: 350, width: 32, height: 32 }, "left"],
  ["left", { x: 8, y: 350, width: 32, height: 32 }, "right"],
  ["top", { x: 160, y: 24, width: 32, height: 32 }, "bottom"],
  ["bottom", { x: 160, y: 790, width: 32, height: 32 }, "top"],
] as const)(
  "places a %s tooltip clear of an edge trigger",
  (requested, anchor, expected) => {
    const result = getTooltipPosition(anchor, bubble, viewport, requested);
    expect(result.position).toBe(expected);
    const overlaps =
      result.left < anchor.x + anchor.width &&
      result.left + bubble.width > anchor.x &&
      result.top < anchor.y + anchor.height &&
      result.top + bubble.height > anchor.y;
    expect(overlaps).toBe(false);
    expect(result.left).toBeGreaterThanOrEqual(8);
    expect(result.left + bubble.width).toBeLessThanOrEqual(viewport.width - 8);
  },
);

it("uses vertical space when neither side fits", () => {
  const result = getTooltipPosition(
    { x: 140, y: 350, width: 100, height: 32 },
    { width: 200, height: 60 },
    viewport,
    "left",
  );
  expect(result.position).toBe("bottom");
  expect(result.top).toBeGreaterThanOrEqual(382);
});
