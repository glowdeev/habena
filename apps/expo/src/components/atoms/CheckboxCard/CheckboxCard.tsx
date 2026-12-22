import type { ComponentProps, ReactNode } from "react";
import { useState } from "react";
import { Pressable, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineBook, IconOutlineCheck } from "../../icons";

type CheckboxCardLeadingArtwork = "none" | "icon" | "image";

interface CheckboxCardProps extends Omit<
  ComponentProps<typeof Pressable>,
  | "children"
  | "onPress"
  | "disabled"
  | "accessibilityRole"
  | "role"
  | "aria-checked"
> {
  title: string;
  description?: string;
  isSelected?: boolean;
  leadingArtwork?: CheckboxCardLeadingArtwork;
  /** Artwork shown when leadingArtwork is not none; the icon default is the book icon. */
  artwork?: ReactNode;
  onCheckedChange?: (isSelected: boolean) => void;
  /** No Figma design yet. Radio semantics for an exclusive choice, without the trailing box. */
  selectionMode?: "multiple" | "single";
  /** No Figma design yet. */
  isDisabled?: boolean;
}

function CheckboxCard({
  title,
  description,
  isSelected = false,
  leadingArtwork = "none",
  artwork,
  onCheckedChange,
  selectionMode = "multiple",
  isDisabled = false,
  accessibilityLabel = title,
  accessibilityHint = description,
  accessibilityState,
  className,
  style,
  onFocus,
  onBlur,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  ...props
}: CheckboxCardProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [focused, setFocused] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isSingle = selectionMode === "single";
  const textClass = isSelected ? "text-global-brand-70" : "text-global-grey-70";

  return (
    <Pressable
      {...props}
      accessible
      accessibilityRole={isSingle ? "radio" : "checkbox"}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{
        ...accessibilityState,
        checked: isSelected,
        disabled: isDisabled,
      }}
      disabled={isDisabled}
      onPress={() => {
        if (isSingle && isSelected) return;
        onCheckedChange?.(isSingle || !isSelected);
      }}
      onFocus={(event) => {
        setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        onBlur?.(event);
      }}
      onPressIn={(event) => {
        setPressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        onPressOut?.(event);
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
        "gap-space-4 p-space-4 rounded-corner-radius-lg w-full flex-row items-center border-2 border-b-4",
        // Focus, pressed and disabled looks have no Figma design yet.
        focused
          ? "border-semantic-accent-moderate"
          : isSelected
            ? "border-global-brand-40"
            : "border-global-grey-30",
        isSelected ? "bg-global-brand-20" : "bg-global-white",
        isDisabled ? "opacity-50" : pressed ? "opacity-85" : undefined,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={typeof style === "function" ? style({ pressed, hovered }) : style}
    >
      {leadingArtwork !== "none" && (
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={[
            "w-component-checkbox-card-image-size h-component-checkbox-card-image-size rounded-corner-radius-md shrink-0 items-center justify-center",
            leadingArtwork === "icon"
              ? isSelected
                ? "bg-global-brand-30"
                : "bg-global-grey-20"
              : undefined,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {artwork ??
            (leadingArtwork === "icon" ? (
              <IconOutlineBook
                color={getTokenValue(
                  isSelected ? "semantic/accent/moderate" : "semantic/fg/base",
                  mode,
                )}
              />
            ) : null)}
        </View>
      )}
      <View className="gap-space-2 min-w-0 flex-1">
        <Text
          className={`text-typography-font-size-lg font-typography-font-weight-bold font-sans leading-[18px] ${textClass}`}
          // includeFontPadding is an Android-only Text prop with no NativeWind class.
          style={{ includeFontPadding: false }}
        >
          {title}
        </Text>
        {description ? (
          <Text
            className={`text-typography-font-size-md font-sans leading-[24px] ${textClass}`}
            // includeFontPadding is an Android-only Text prop with no NativeWind class.
            style={{ includeFontPadding: false }}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {!isSingle && (
        // Mirrors the Checkbox atom's unchecked and checked looks; atoms cannot import atoms.
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={[
            "size-size-xs rounded-corner-radius-sm shrink-0 items-center justify-center border",
            isSelected
              ? "bg-semantic-accent-moderate border-semantic-accent-moderate"
              : "border-semantic-border-subtle",
          ].join(" ")}
        >
          {isSelected && (
            <IconOutlineCheck
              size={15}
              color={getTokenValue("semantic/accent/on-accent", mode)}
            />
          )}
        </View>
      )}
    </Pressable>
  );
}

export { CheckboxCard };
export type { CheckboxCardLeadingArtwork, CheckboxCardProps };
