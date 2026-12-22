import type { ViewProps } from "react-native";
import { Pressable, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineMinus, IconOutlinePlus } from "../../icons";

type StepperSize = "small" | "medium" | "large";
type StepperVariant =
  "minimal" | "outlined" | "outlinedRoundButton" | "roundButton";

interface StepperProps extends ViewProps {
  accessibilityLabel: string;
  value: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: StepperSize;
  variant?: StepperVariant;
  isDisabled?: boolean;
}

const buttonSize = {
  small: { className: "size-size-sm", px: 32 },
  medium: { className: "size-size-md", px: 40 },
  large: { className: "size-size-lg", px: 48 },
} as const;
const separatorHeight = {
  small: "h-[20px]",
  medium: "h-size-xs",
  large: "h-size-sm",
} as const;
const outlinedCounterWidth = {
  small: "min-w-[35px]",
  medium: "min-w-[35px]",
  large: "min-w-[56px]",
} as const;
const roundCounterHeight = {
  small: "h-[20px]",
  medium: "h-size-xs",
  large: "h-size-sm",
} as const;
const outlinedRoundCounterWidth = {
  small: "min-w-[52px]",
  medium: "min-w-[60px]",
  large: "min-w-[76px]",
} as const;

function Stepper({
  accessibilityLabel,
  value,
  onValueChange,
  min = 0,
  max = Infinity,
  step = 1,
  size = "small",
  variant = "outlined",
  isDisabled = false,
  className,
  ...props
}: StepperProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const height = buttonSize[size].px;
  // The Minimal medium design keeps the 16 icon of the small button inside its 40 square.
  const iconSize = variant === "minimal" && size !== "large" ? 16 : height / 2;
  const hitSlop = Math.max(0, (44 - height) / 2);
  const round = variant === "roundButton" || variant === "outlinedRoundButton";
  const blocked =
    isDisabled ||
    !Number.isFinite(value) ||
    !Number.isFinite(step) ||
    step <= 0 ||
    Number.isNaN(min) ||
    Number.isNaN(max) ||
    min > max;
  const displayValue = Number.isFinite(value) ? String(value) : "—";
  const valueWeight =
    variant === "outlined" || size !== "small"
      ? "font-typography-font-weight-bold"
      : "font-typography-font-weight-regular";

  function iconToken(
    buttonDisabled: boolean,
  ):
    | "semantic/fg/disabled"
    | "semantic/accent/moderate"
    | "semantic/accent/on-accent"
    | "semantic/bg/canvas" {
    if (buttonDisabled) return "semantic/fg/disabled";
    if (variant !== "roundButton") return "semantic/accent/moderate";
    return size === "medium"
      ? "semantic/accent/on-accent"
      : "semantic/bg/canvas";
  }

  function renderButton(direction: -1 | 1) {
    const Icon = direction === -1 ? IconOutlineMinus : IconOutlinePlus;
    const buttonDisabled =
      blocked || (direction === -1 ? value <= min : value >= max);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${direction === -1 ? "Decrease" : "Increase"} ${accessibilityLabel}`}
        accessibilityState={{ disabled: buttonDisabled }}
        accessibilityValue={{
          now: Number.isFinite(value) ? value : undefined,
          min: Number.isFinite(min) ? min : undefined,
          max: Number.isFinite(max) ? max : undefined,
        }}
        disabled={buttonDisabled}
        hitSlop={{ top: hitSlop, bottom: hitSlop }}
        onPress={() => {
          if (buttonDisabled) return;
          const next = Math.min(
            max,
            Math.max(min, Number((value + direction * step).toPrecision(14))),
          );
          if (next !== value) onValueChange?.(next);
        }}
        className={[
          buttonSize[size].className,
          "items-center justify-center",
          variant === "minimal" ? "" : "rounded-corner-radius-full",
          !round
            ? "bg-transparent"
            : buttonDisabled
              ? "bg-semantic-bg-disabled"
              : variant === "roundButton"
                ? "bg-semantic-accent-moderate"
                : "bg-semantic-accent-subtle",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <Icon
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          size={iconSize}
          color={getTokenValue(iconToken(buttonDisabled), mode)}
        />
      </Pressable>
    );
  }

  const valueText = (
    <Text
      // Round Button merges the value into each button; the other forms read it as its own stop.
      accessible={variant !== "roundButton"}
      importantForAccessibility={variant === "roundButton" ? "no" : "auto"}
      accessibilityLabel={`${accessibilityLabel}: ${displayValue}`}
      accessibilityLiveRegion="polite"
      numberOfLines={1}
      className={[
        "text-typography-font-size-md text-center font-sans leading-[16px]",
        valueWeight,
        variant === "outlined" && blocked
          ? "text-semantic-fg-disabled"
          : "text-semantic-fg-base",
      ].join(" ")}
    >
      {displayValue}
    </Text>
  );

  return (
    <View
      {...props}
      accessible={false}
      className={[
        "flex-row items-center self-start",
        variant === "minimal" &&
          (blocked
            ? "bg-semantic-bg-disabled rounded-corner-radius-full"
            : "bg-semantic-accent-subtle rounded-corner-radius-full"),
        variant === "outlined" &&
          (blocked
            ? "bg-semantic-bg-disabled border-semantic-border-disabled rounded-corner-radius-full border-[1px]"
            : "border-semantic-border-subtle rounded-corner-radius-full border-[1px]"),
        variant === "outlinedRoundButton" &&
          "border-semantic-border-subtle rounded-corner-radius-full p-space-2 gap-space-2 border-[1px]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {renderButton(-1)}
      {variant === "minimal" ? (
        <View
          accessible={false}
          className={[
            "w-px",
            separatorHeight[size],
            blocked
              ? "bg-semantic-border-disabled"
              : "bg-semantic-accent-muted",
          ].join(" ")}
        />
      ) : (
        <View
          className={[
            "items-center justify-center",
            variant === "outlined" &&
              `${outlinedCounterWidth[size]} px-space-1`,
            variant === "roundButton" &&
              `min-w-size-xl px-space-1 ${roundCounterHeight[size]}`,
            variant === "outlinedRoundButton" &&
              `${outlinedRoundCounterWidth[size]} px-space-1 self-stretch`,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {valueText}
        </View>
      )}
      {renderButton(1)}
    </View>
  );
}

export { Stepper };
export type { StepperProps, StepperSize, StepperVariant };
