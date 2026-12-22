import type { ViewProps } from "react-native";
import { useState } from "react";
import { Pressable, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";

interface ButtonGroupItem {
  /** Stable identity passed to `onPress`. */
  value: string;
  /** Visible text and the accessible name. */
  label: string;
  accessibilityLabel?: string;
  /** Leading 24 icon: the Button Groups - Has Icon design. */
  icon?: IconComponent;
}

interface ButtonGroupProps extends Omit<ViewProps, "children"> {
  /** Segments in reading order; 2–5 items are designed. */
  items: readonly ButtonGroupItem[];
  onPress?: (value: string) => void;
}

function ButtonGroup({
  items,
  onPress,
  className,
  style,
  ...props
}: ButtonGroupProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [pressedValue, setPressedValue] = useState<string | null>(null);
  const [hoveredValue, setHoveredValue] = useState<string | null>(null);
  const [focusedValue, setFocusedValue] = useState<string | null>(null);

  if (items.length === 0) return null;

  return (
    <View
      {...props}
      accessible={false}
      className={["w-full flex-row", className].filter(Boolean).join(" ")}
      style={style}
    >
      {items.map((item, index) => {
        const isFirst = index === 0;
        const isLast = index === items.length - 1;
        const pressed = pressedValue === item.value;
        const hovered = hoveredValue === item.value;
        // The two designs disagree; the text form puts the accent border and
        // ring on focus, and that rule applies to the icon form too.
        const focused = focusedValue === item.value;
        const radius = [
          isFirst ? "rounded-s-corner-radius-full" : "",
          isLast ? "rounded-e-corner-radius-full" : "",
        ];
        const Icon = item.icon;

        return (
          <Pressable
            key={item.value}
            accessibilityRole="button"
            accessibilityLabel={item.accessibilityLabel ?? item.label}
            onPress={() => onPress?.(item.value)}
            onPressIn={() => setPressedValue(item.value)}
            onPressOut={() => setPressedValue(null)}
            onHoverIn={() => setHoveredValue(item.value)}
            onHoverOut={() => setHoveredValue(null)}
            onFocus={() => setFocusedValue(item.value)}
            onBlur={() => setFocusedValue(null)}
            className={[
              "px-space-8 min-w-0 flex-1 flex-row items-center justify-center",
              Icon ? "py-space-3 gap-space-1" : "py-space-4",
              pressed || focused
                ? "bg-semantic-bg-muted"
                : hovered
                  ? "bg-semantic-bg-subtle"
                  : "bg-semantic-bg-canvas",
              focused ? "z-10" : "",
              ...radius,
            ]
              .filter(Boolean)
              .join(" ")}
            // boxShadow stays in style: shadow/focus is an effect style with no
            // theme utility.
            style={{
              boxShadow: focused
                ? [
                    {
                      offsetX: 0,
                      offsetY: 0,
                      blurRadius: 0,
                      spreadDistance: 4,
                      color: "rgba(114, 87, 255, 0.3)",
                    },
                  ]
                : [],
            }}
          >
            {/* Figma's border is inside the 48 height, so it must not add size. */}
            <View
              pointerEvents="none"
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              className={[
                "absolute inset-0",
                focused
                  ? `border-semantic-accent-moderate border-y-2 border-s-2 ${isLast ? "border-e-2" : ""}`
                  : `border-semantic-border-muted border-y border-s ${isLast ? "border-e" : ""}`,
                ...radius,
              ]
                .filter(Boolean)
                .join(" ")}
            />
            {Icon ? (
              <View
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                <Icon
                  size={24}
                  color={getTokenValue("semantic/accent/moderate", mode)}
                />
              </View>
            ) : null}
            <Text
              className="text-typography-font-size-md font-typography-font-weight-bold text-semantic-accent-moderate shrink text-center font-sans leading-none"
              numberOfLines={1}
              // NativeWind has no utility for Android's includeFontPadding.
              style={{ includeFontPadding: false }}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export { ButtonGroup };
export type { ButtonGroupItem, ButtonGroupProps };
