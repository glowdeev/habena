type TooltipPosition = "top" | "right" | "bottom" | "left";
interface Size {
  width: number;
  height: number;
}
interface Anchor extends Size {
  x: number;
  y: number;
}

function getTooltipPosition(
  anchor: Anchor,
  bubble: Size,
  viewport: Size,
  requested: TooltipPosition,
) {
  const available = {
    top: anchor.y - 24,
    bottom: viewport.height - anchor.y - anchor.height - 24,
    left: anchor.x - 8,
    right: viewport.width - anchor.x - anchor.width - 8,
  };
  const opposite: Record<TooltipPosition, TooltipPosition> = {
    top: "bottom",
    bottom: "top",
    left: "right",
    right: "left",
  };
  const candidates: TooltipPosition[] = [
    requested,
    opposite[requested],
    "bottom",
    "top",
    "right",
    "left",
  ];
  const position =
    candidates.find(
      (side) =>
        available[side] >=
        (side === "top" || side === "bottom" ? bubble.height : bubble.width) +
          6,
    ) ??
    candidates.reduce(
      (best, side) => (available[side] > available[best] ? side : best),
      requested,
    );
  const horizontal = position === "left" || position === "right";
  const anchorX = anchor.x + anchor.width / 2;
  const anchorY = anchor.y + anchor.height / 2;
  const desiredX =
    position === "left"
      ? anchor.x - bubble.width - 6
      : position === "right"
        ? anchor.x + anchor.width + 6
        : anchorX - bubble.width / 2;
  const desiredY =
    position === "top"
      ? anchor.y - bubble.height - 6
      : position === "bottom"
        ? anchor.y + anchor.height + 6
        : anchorY - bubble.height / 2;
  const left = Math.max(
    8,
    Math.min(viewport.width - bubble.width - 8, desiredX),
  );
  const top = Math.max(
    24,
    Math.min(viewport.height - bubble.height - 24, desiredY),
  );
  const arrowOffset = horizontal
    ? Math.max(6, Math.min(bubble.height - 18, anchorY - top - 6))
    : Math.max(0, Math.min(bubble.width - 44, anchorX - left - 22));
  return { position, horizontal, left, top, arrowOffset };
}

export { getTooltipPosition };
