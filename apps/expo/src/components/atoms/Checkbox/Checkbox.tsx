import type { PressableProps } from "react-native";
import { useState } from "react";
import { Pressable, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineCheck, IconOutlineMinus } from "../../icons";

interface CheckboxProps extends Omit<
  PressableProps,
  | "children"
  | "onPress"
  | "disabled"
  | "accessibilityRole"
  | "accessibilityState"
  | "role"
  | "aria-checked"
> {
  /** The design has no label layer, so the caller names the box. */
  accessibilityLabel: string;
  isChecked?: boolean;
  isIndeterminate?: boolean;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isSkeleton?: boolean;
  onCheckedChange?: (isChecked: boolean) => void;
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

function Checkbox({
  accessibilityLabel,
  accessibilityHint,
  isChecked = false,
  isIndeterminate = false,
  isInvalid = false,
  isDisabled = false,
  isSkeleton = false,
  onCheckedChange,
  className,
  style,
  onFocus,
  onBlur,
  onHoverIn,
  onHoverOut,
  onPressIn,
  onPressOut,
  ...props
}: CheckboxProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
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
  // The design defines the skeleton only for the unchecked box.
  const isSelected = !isSkeleton && (isIndeterminate || isChecked);
  const boxClass = isSkeleton
    ? "bg-semantic-bg-muted"
    : isDisabled
      ? "bg-semantic-bg-disabled border border-semantic-border-disabled"
      : isSelected
        ? isInvalid
          ? "bg-semantic-bg-error-contrast"
          : isPressed
            ? "bg-semantic-accent-strong"
            : isHovered
              ? "bg-semantic-accent-bold"
              : "bg-semantic-accent-moderate border border-semantic-accent-moderate"
        : isInvalid
          ? "border border-semantic-fg-error"
          : isPressed
            ? "bg-semantic-accent-moderate border border-semantic-accent-moderate"
            : isHovered
              ? "border border-semantic-accent-moderate"
              : isFocusLook
                ? "bg-semantic-bg-canvas border-2 border-semantic-accent-moderate"
                : "border border-semantic-border-subtle";
  const iconToken = isDisabled
    ? "semantic/fg/disabled"
    : isInvalid
      ? "semantic/fg/on-contrast"
      : isIndeterminate || isPressed || isHovered || isFocusLook
        ? "semantic/bg/canvas"
        : "semantic/accent/on-accent";
  const SelectionIcon = isIndeterminate ? IconOutlineMinus : IconOutlineCheck;
  const hint = [isInvalid ? "Invalid" : undefined, accessibilityHint]
    .filter(Boolean)
    .join(", ");

  return (
    <Pressable
      {...props}
      accessible={!isSkeleton}
      accessibilityRole={isSkeleton ? undefined : "checkbox"}
      accessibilityLabel={accessibilityLabel}
      // React Native 0.86 has no invalid accessibility state, so the hint carries it.
      accessibilityHint={hint || undefined}
      accessibilityState={{
        checked: isIndeterminate ? "mixed" : isChecked,
        disabled: isDisabled,
      }}
      accessibilityElementsHidden={isSkeleton}
      importantForAccessibility={isSkeleton ? "no-hide-descendants" : "auto"}
      focusable={!isSkeleton}
      disabled={blocked}
      hitSlop={props.hitSlop ?? getTokenValue("spacing/space-3")}
      onPress={
        blocked
          ? undefined
          : () => onCheckedChange?.(isIndeterminate ? true : !isChecked)
      }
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
        "size-size-xs rounded-corner-radius-sm shrink-0 items-center justify-center self-start",
        boxClass,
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
      {isSelected && (
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <SelectionIcon size={15} color={getTokenValue(iconToken, mode)} />
        </View>
      )}
    </Pressable>
  );
}

export { Checkbox };
export type { CheckboxProps };
