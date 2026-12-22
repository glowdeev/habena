import type { ViewProps } from "react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

type PageControlVariant =
  "dot" | "bar" | "dotForBackground" | "barForBackground";

interface PageControlProps extends Omit<ViewProps, "children"> {
  count: number;
  /** Zero-based selected page. */
  page: number;
  onPageChange?: (page: number) => void;
  variant?: PageControlVariant;
}

const focusRing = "shadow-[0px_0px_0px_4px_rgba(114,87,255,0.3)]";

function indicatorClassName(
  variant: PageControlVariant,
  isSelected: boolean,
  interaction: "rest" | "hovered" | "pressed" | "focused",
) {
  const shape =
    variant === "bar" || variant === "barForBackground"
      ? "w-space-8 h-space-2 rounded-corner-radius-full"
      : "size-space-2 rounded-corner-radius-full";
  const ring = interaction === "focused" ? focusRing : "";

  if (variant === "dotForBackground" || variant === "barForBackground") {
    // Figma changes only the layer opacity here: 30% at rest when unselected, 30% on hover when selected.
    const faded =
      (interaction === "rest" && !isSelected) ||
      (interaction === "hovered" && isSelected);
    return [
      shape,
      "bg-semantic-accent-on-accent",
      faded ? "opacity-30" : "opacity-100",
      ring,
    ].join(" ");
  }

  const fill = isSelected
    ? interaction === "hovered" || interaction === "pressed"
      ? "bg-semantic-accent-bold"
      : "bg-semantic-accent-moderate"
    : interaction === "hovered"
      ? "bg-semantic-bg-interactive-secondary"
      : interaction === "pressed"
        ? "bg-semantic-accent-muted"
        : "bg-semantic-bg-interactive-primary";
  return [shape, fill, ring].join(" ");
}

function PageControl({
  count,
  page,
  onPageChange,
  variant = "dot",
  className,
  ...props
}: PageControlProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [pressed, setPressed] = useState<number | null>(null);
  const [focused, setFocused] = useState<number | null>(null);
  const pageCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const current = Number.isFinite(page)
    ? Math.max(0, Math.min(pageCount - 1, Math.floor(page)))
    : 0;
  const interactive = Boolean(onPageChange);
  if (pageCount === 0) return null;

  return (
    <View
      {...props}
      accessible={!interactive}
      accessibilityLabel={
        interactive
          ? props.accessibilityLabel
          : `${props.accessibilityLabel ? `${props.accessibilityLabel}, ` : ""}Page ${current + 1} of ${pageCount}`
      }
      className={["flex-row flex-wrap items-center justify-center", className]
        .filter(Boolean)
        .join(" ")}
    >
      {Array.from({ length: pageCount }, (_, index) => {
        const isSelected = index === current;
        const interaction = !interactive
          ? "rest"
          : pressed === index
            ? "pressed"
            : focused === index
              ? "focused"
              : hovered === index
                ? "hovered"
                : "rest";
        return (
          <Pressable
            key={index}
            accessible={interactive}
            accessibilityRole={interactive ? "button" : undefined}
            accessibilityLabel={
              interactive ? `Page ${index + 1} of ${pageCount}` : undefined
            }
            accessibilityElementsHidden={!interactive}
            importantForAccessibility={
              interactive ? "auto" : "no-hide-descendants"
            }
            accessibilityState={{ selected: isSelected }}
            disabled={!interactive}
            onPress={isSelected ? undefined : () => onPageChange?.(index)}
            onHoverIn={() => setHovered(index)}
            onHoverOut={() => setHovered(null)}
            onPressIn={() => setPressed(index)}
            onPressOut={() => setPressed(null)}
            onFocus={() => setFocused(index)}
            onBlur={() => setFocused(null)}
            className={
              interactive
                ? "min-h-[44px] min-w-[44px] items-center justify-center"
                : "px-space-1 items-center justify-center"
            }
          >
            <View
              accessible={false}
              className={indicatorClassName(variant, isSelected, interaction)}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

export { PageControl };
export type { PageControlProps, PageControlVariant };
