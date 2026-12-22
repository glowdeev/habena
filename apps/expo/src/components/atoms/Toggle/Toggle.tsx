import type { PressableProps } from "react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

type ToggleSize = "medium" | "large";

interface ToggleProps extends Omit<
  PressableProps,
  | "children"
  | "onPress"
  | "disabled"
  | "accessibilityRole"
  | "accessibilityState"
> {
  accessibilityLabel: string;
  isChecked?: boolean;
  isDisabled?: boolean;
  isSkeleton?: boolean;
  onValueChange?: (isChecked: boolean) => void;
  /** Selects the ToggleMedium (40 x 24) or ToggleLarge (56 x 32) spec. */
  size?: ToggleSize;
}

const sizeClasses: Record<ToggleSize, { track: string; knob: string }> = {
  medium: { track: "w-size-md h-size-xs", knob: "h-[20px] w-[20px]" },
  large: { track: "w-space-14 h-size-sm", knob: "h-[28px] w-[28px]" },
};

const focusRing = [
  {
    offsetX: 0,
    offsetY: 0,
    blurRadius: 0,
    spreadDistance: 4,
    color: "rgba(114, 87, 255, 0.3)",
  },
];

function Toggle({
  accessibilityLabel,
  isChecked = false,
  isDisabled = false,
  isSkeleton = false,
  onValueChange,
  size = "medium",
  className,
  style,
  onFocus,
  onBlur,
  onHoverIn,
  onHoverOut,
  onPressIn,
  onPressOut,
  ...props
}: ToggleProps) {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const blocked = isDisabled || isSkeleton;
  const interactive = !blocked;
  // The design defines the skeleton only for the off track.
  const checked = isChecked && !isSkeleton;
  const trackClass = isSkeleton
    ? "bg-semantic-bg-muted"
    : isDisabled
      ? "bg-semantic-bg-disabled"
      : checked
        ? interactive && pressed
          ? "bg-semantic-accent-strong"
          : interactive && hovered
            ? "bg-semantic-accent-bold"
            : "bg-semantic-accent-moderate"
        : interactive && pressed
          ? "bg-semantic-bg-interactive-tertiary"
          : interactive && hovered
            ? "bg-semantic-bg-interactive-secondary"
            : "bg-semantic-bg-interactive-primary";

  return (
    <Pressable
      {...props}
      accessible={!isSkeleton}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole={isSkeleton ? undefined : "switch"}
      accessibilityState={{ checked, disabled: isDisabled }}
      accessibilityElementsHidden={isSkeleton}
      importantForAccessibility={isSkeleton ? "no-hide-descendants" : "auto"}
      focusable={!isSkeleton}
      disabled={blocked}
      hitSlop={props.hitSlop ?? getTokenValue("spacing/space-3")}
      onPress={blocked ? undefined : () => onValueChange?.(!isChecked)}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      onHoverIn={(event) => {
        setHovered(true);
        onHoverIn?.(event);
      }}
      onHoverOut={(event) => {
        setHovered(false);
        onHoverOut?.(event);
      }}
      onPressIn={(event) => {
        setPressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        onPressOut?.(event);
      }}
      className={[
        "rounded-corner-radius-full justify-center overflow-hidden p-[2px]",
        sizeClasses[size].track,
        trackClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[
        // NativeWind shadow classes are not verified on a device yet; Button uses the same ring.
        { boxShadow: interactive && focused ? focusRing : [] },
        typeof style === "function" ? style({ pressed, hovered }) : style,
      ]}
    >
      {!isSkeleton && (
        <View
          accessible={false}
          className={[
            "rounded-corner-radius-full",
            sizeClasses[size].knob,
            checked ? "self-end" : "self-start",
            isDisabled
              ? "bg-semantic-fg-disabled"
              : "bg-semantic-accent-on-accent",
          ].join(" ")}
        />
      )}
    </Pressable>
  );
}

export { Toggle };
export type { ToggleProps, ToggleSize };
