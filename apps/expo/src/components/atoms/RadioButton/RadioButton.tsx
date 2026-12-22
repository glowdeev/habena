import type { PressableProps } from "react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface RadioButtonProps extends Omit<
  PressableProps,
  | "children"
  | "onPress"
  | "disabled"
  | "accessibilityRole"
  | "accessibilityState"
> {
  /** The design has no label layer, so the caller names the option. */
  accessibilityLabel: string;
  isChecked?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isSkeleton?: boolean;
  /** Called when an unchecked option is activated; the group owns the value. */
  onSelect?: () => void;
}

const focusRing = [
  {
    offsetX: 0,
    offsetY: 0,
    blurRadius: 0,
    spreadDistance: 4,
    color: "rgba(114, 87, 255, 0.3)",
  },
];

function RadioButton({
  accessibilityLabel,
  accessibilityHint,
  isChecked = false,
  isInvalid = false,
  isDisabled = false,
  isSkeleton = false,
  onSelect,
  className,
  style,
  onFocus,
  onBlur,
  onHoverIn,
  onHoverOut,
  onPressIn,
  onPressOut,
  ...props
}: RadioButtonProps) {
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const blocked = isDisabled || isSkeleton;
  // Persistent states win over runtime ones: skeleton, then disabled, then invalid.
  const interactive = !blocked && !isInvalid;
  const isFocused = !blocked && focused;
  const isPressed = interactive && pressed;
  const isHovered = interactive && hovered && !isPressed;
  const isFocusLook = interactive && isFocused && !isPressed && !isHovered;
  // The design defines the skeleton only for the unchecked circle.
  const checked = isChecked && !isSkeleton;
  const circleClass = isSkeleton
    ? "bg-semantic-bg-muted"
    : isDisabled
      ? "bg-semantic-bg-disabled border border-semantic-border-disabled"
      : checked
        ? isInvalid
          ? "bg-semantic-bg-error-contrast border border-semantic-bg-error-contrast"
          : isPressed
            ? "bg-semantic-accent-strong border border-semantic-accent-strong"
            : isHovered
              ? // The design uses primitive primary/70 here, which the theme does not expose.
                "bg-semantic-accent-bold border border-semantic-accent-bold"
              : "bg-semantic-accent-moderate border border-semantic-accent-moderate"
        : isInvalid
          ? "border border-semantic-bg-error-contrast"
          : isPressed
            ? "bg-semantic-accent-moderate border border-semantic-accent-moderate"
            : isHovered
              ? "border border-semantic-accent-moderate"
              : isFocusLook
                ? "border-2 border-semantic-accent-moderate"
                : "border border-semantic-border-muted";
  const hint = [isInvalid ? "Invalid" : undefined, accessibilityHint]
    .filter(Boolean)
    .join(", ");

  return (
    <Pressable
      {...props}
      accessible={!isSkeleton}
      accessibilityLabel={accessibilityLabel}
      // React Native 0.86 has no invalid accessibility state, so the hint carries it.
      accessibilityHint={hint || undefined}
      accessibilityRole={isSkeleton ? undefined : "radio"}
      accessibilityState={{ checked, disabled: isDisabled }}
      accessibilityElementsHidden={isSkeleton}
      importantForAccessibility={isSkeleton ? "no-hide-descendants" : "auto"}
      focusable={!isSkeleton}
      disabled={blocked}
      hitSlop={props.hitSlop ?? getTokenValue("spacing/space-3")}
      onPress={blocked || isChecked ? undefined : onSelect}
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
        "size-size-xs rounded-corner-radius-full shrink-0 items-center justify-center self-start",
        circleClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[
        // NativeWind shadow classes are not verified on a device yet; Button uses the same ring.
        { boxShadow: isFocused ? focusRing : [] },
        typeof style === "function" ? style({ pressed, hovered }) : style,
      ]}
    >
      {checked && (
        <View
          accessible={false}
          className={[
            "size-space-2 rounded-corner-radius-full",
            isDisabled
              ? "bg-semantic-fg-disabled"
              : "bg-semantic-accent-on-accent",
          ].join(" ")}
        />
      )}
    </Pressable>
  );
}

export { RadioButton };
export type { RadioButtonProps };
