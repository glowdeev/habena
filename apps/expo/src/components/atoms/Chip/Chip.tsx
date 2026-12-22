import type { ComponentProps } from "react";
import type { ImageSourcePropType } from "react-native";
import { useState } from "react";
import { Image, Pressable, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";
import {
  IconOutlineCancel,
  IconOutlineCheck,
  IconOutlinePlus,
} from "../../icons";

type ChipVariant = "filled" | "outlined" | "neutral";
type ChipIconPosition = "none" | "leading" | "trailing";

interface ChipBaseProps extends Omit<
  ComponentProps<typeof Pressable>,
  "children" | "disabled"
> {
  label: string;
  /** Selects the Chips - Filled or Chips - Outlined design family. `neutral`: No Figma design yet. */
  variant?: ChipVariant;
  isSelected?: boolean;
  /** Receives the next value; the owner updates isSelected. */
  onSelectedChange?: (isSelected: boolean) => void;
  /** Replaces the design glyph (plus, then cancel or check when selected). */
  icon?: IconComponent;
  isInvalid?: boolean;
  isDisabled?: boolean;
  isSkeleton?: boolean;
}

interface ChipWithoutAvatarProps extends ChipBaseProps {
  avatar?: undefined;
  iconPosition?: ChipIconPosition;
  /** Selects the Full Width design sets: 40 tall, start-aligned content. */
  isFullWidth?: boolean;
}

interface ChipWithAvatarProps extends ChipBaseProps {
  /** Decorative 24 image before the label (With Avatar design sets). */
  avatar: ImageSourcePropType;
  iconPosition?: Exclude<ChipIconPosition, "leading">;
  isFullWidth?: false;
}

type ChipProps = ChipWithoutAvatarProps | ChipWithAvatarProps;

function Chip({
  label,
  variant = "filled",
  isSelected = false,
  onSelectedChange,
  icon,
  iconPosition = "none",
  avatar,
  isFullWidth = false,
  isInvalid = false,
  isDisabled = false,
  isSkeleton = false,
  accessibilityLabel = label,
  accessibilityState,
  accessibilityValue,
  className,
  style,
  hitSlop,
  onPress,
  onPressIn,
  onPressOut,
  onFocus,
  onBlur,
  onHoverIn,
  onHoverOut,
  ...props
}: ChipProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  const hasAvatar = avatar !== undefined;
  const isNeutral = variant === "neutral";
  const isCompactNeutral = isNeutral && !hasAvatar && !isFullWidth;
  // The avatar takes the leading position, so no leading icon renders with it.
  const position =
    hasAvatar && iconPosition === "leading" ? "none" : iconPosition;
  const tone = isDisabled
    ? "disabled"
    : isInvalid
      ? "invalid"
      : pressed
        ? "pressed"
        : hovered
          ? "hovered"
          : focused
            ? "focused"
            : "rest";
  const fillClass =
    tone === "disabled"
      ? "bg-semantic-bg-disabled"
      : tone === "invalid"
        ? "bg-semantic-bg-error"
        : isSelected
          ? tone === "pressed"
            ? "bg-semantic-accent-strong"
            : tone === "hovered"
              ? "bg-semantic-accent-bold"
              : "bg-semantic-accent-moderate"
          : isNeutral
            ? "bg-semantic-bg-muted"
            : variant === "outlined"
              ? tone === "pressed"
                ? "bg-semantic-accent-muted"
                : tone === "hovered"
                  ? "bg-semantic-accent-subtle"
                  : "bg-semantic-bg-canvas"
              : tone === "pressed"
                ? "bg-semantic-accent-dim"
                : tone === "hovered"
                  ? "bg-semantic-accent-muted"
                  : "bg-semantic-accent-subtle";
  const borderClass =
    variant !== "outlined" || isSelected || tone === "disabled"
      ? null
      : tone === "invalid"
        ? hasAvatar
          ? null
          : "border-semantic-border-error"
        : tone === "pressed"
          ? "border-semantic-accent-dim"
          : tone === "focused"
            ? isFullWidth
              ? null
              : "border-semantic-accent-dim"
            : "border-semantic-accent-muted";
  const contentToken = isDisabled
    ? "semantic/fg/disabled"
    : isInvalid
      ? hasAvatar
        ? "semantic/bg/error-contrast"
        : "semantic/fg/error"
      : isSelected
        ? "semantic/accent/on-accent"
        : isNeutral
          ? "semantic/fg/base"
          : "semantic/accent/bold";
  const textClass = isDisabled
    ? "text-semantic-fg-disabled"
    : isInvalid
      ? hasAvatar
        ? "text-semantic-bg-error-contrast"
        : "text-semantic-fg-error"
      : isSelected
        ? "text-semantic-accent-on-accent"
        : isNeutral
          ? "text-semantic-fg-base"
          : "text-semantic-accent-bold";
  const layoutClass = isCompactNeutral
    ? "min-h-[30px] px-space-3 py-space-2 gap-space-2 self-start max-w-full"
    : hasAvatar
      ? `py-space-1 pl-space-1 gap-space-2 self-start max-w-full ${
          position === "trailing" ? "pr-space-2" : "pr-space-3"
        }`
      : `${
          isFullWidth
            ? "h-size-md w-full self-stretch py-space-3 gap-[6px]"
            : "py-space-2 gap-space-2 self-start max-w-full"
        } ${
          position === "leading"
            ? "pl-space-3 pr-space-4"
            : position === "trailing"
              ? "pl-space-4 pr-space-3"
              : "px-space-4"
        }`;
  const Glyph =
    icon ??
    (isSelected
      ? isFullWidth
        ? IconOutlineCheck
        : IconOutlineCancel
      : IconOutlinePlus);
  const iconSize = getTokenValue("size/2xs");
  const glyph = (
    <View
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Glyph
        accessible={false}
        size={iconSize}
        color={getTokenValue(contentToken, mode)}
      />
    </View>
  );

  if (isSkeleton) {
    return (
      <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className={[
          "bg-semantic-bg-muted rounded-corner-radius-full",
          isFullWidth
            ? "h-size-md w-full self-stretch"
            : "h-size-sm w-size-2xl self-start",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      />
    );
  }

  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        ...accessibilityState,
        selected: isSelected,
        disabled: isDisabled,
      }}
      accessibilityValue={
        tone === "invalid" ? { text: "Invalid" } : accessibilityValue
      }
      disabled={isDisabled}
      hitSlop={
        hitSlop ?? (isFullWidth ? { top: 4, bottom: 4 } : { top: 8, bottom: 8 })
      }
      onPress={(event) => {
        onSelectedChange?.(!isSelected);
        onPress?.(event);
      }}
      onPressIn={(event) => {
        setPressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        onPressOut?.(event);
      }}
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
      className={[
        "rounded-corner-radius-full flex-row items-center justify-start",
        layoutClass,
        fillClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[
        {
          // Figma's shadow/focus is an effect style with no theme token.
          boxShadow:
            focused && !isDisabled
              ? [
                  {
                    offsetX: 0,
                    offsetY: 0,
                    blurRadius: 0,
                    spreadDistance: getTokenValue("stroke/stroke-4"),
                    color: "rgba(114, 87, 255, 0.3)",
                  },
                ]
              : [],
        },
        typeof style === "function" ? style({ pressed, hovered }) : style,
      ]}
    >
      {borderClass && (
        <View
          accessible={false}
          className={`rounded-corner-radius-full pointer-events-none absolute inset-0 border ${borderClass}`}
        />
      )}
      {hasAvatar && (
        <Image
          source={avatar}
          accessible={false}
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          className="size-size-xs rounded-corner-radius-full"
        />
      )}
      {position === "leading" && glyph}
      <Text
        className={[
          "font-typography-font-weight-bold shrink font-sans leading-none",
          isCompactNeutral
            ? "text-typography-font-size-sm"
            : "text-typography-font-size-md",
          textClass,
        ].join(" ")}
        numberOfLines={1}
        ellipsizeMode="tail"
        // NativeWind has no utility for the Android-only includeFontPadding.
        style={{ includeFontPadding: false }}
      >
        {label}
      </Text>
      {position === "trailing" && glyph}
    </Pressable>
  );
}

export { Chip };
export type { ChipIconPosition, ChipProps, ChipVariant };
