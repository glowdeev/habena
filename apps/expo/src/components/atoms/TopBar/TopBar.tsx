import type { ViewProps } from "react-native";
import { useState } from "react";
import { Pressable, Text, useColorScheme, View } from "react-native";
import { VariableContextProvider } from "nativewind";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";
import { IconOutlineChevronLeft } from "../../icons";

type TopBarVariant = "centerAligned" | "leftAligned" | "large";
/**
 * centerAligned: icon | label | iconAndLabel. leftAligned and large: none | icon.
 * `none` on centerAligned and text leading actions on leftAligned or large: No Figma design yet.
 */
type TopBarLeadingAction = "none" | "icon" | "label" | "iconAndLabel";
type TopBarTrailingAction = "none" | "label" | "icon" | "button";

interface TopBarIconAction {
  icon: IconComponent;
  /** Accessible name; not drawn. */
  label: string;
  onPress: () => void;
}

interface TopBarProps extends Omit<ViewProps, "children"> {
  title: string;
  variant?: TopBarVariant;
  /** Large only: supporting text under the title. */
  caption?: string;
  /** Defaults to `icon`, or `none` for the large variant. */
  leadingAction?: TopBarLeadingAction;
  leadingIcon?: IconComponent;
  /** Visible text for label actions; the accessible name of the icon action. */
  leadingLabel?: string;
  onLeadingPress?: () => void;
  /** No Figma design yet. */
  isLeadingDisabled?: boolean;
  trailingAction?: TopBarTrailingAction;
  /** Text of the `label` action or the `button` label. */
  trailingLabel?: string;
  onTrailingPress?: () => void;
  trailingIcons?:
    readonly [TopBarIconAction] | readonly [TopBarIconAction, TopBarIconAction];
  /** Disable when the parent already applies the top safe-area inset. */
  safeArea?: boolean;
}

const actionIconSize = 32;
const actionHitSlop = { top: 6, bottom: 6, left: 6, right: 6 };
const labelText =
  "text-typography-font-size-lg font-typography-font-weight-bold font-sans leading-[18px]";

function TopBar({
  title,
  variant = "centerAligned",
  caption,
  leadingAction = variant === "large" ? "none" : "icon",
  leadingIcon: LeadingIcon = IconOutlineChevronLeft,
  leadingLabel,
  onLeadingPress,
  isLeadingDisabled = false,
  trailingAction = "none",
  trailingLabel,
  onTrailingPress,
  trailingIcons,
  safeArea = true,
  className,
  ...props
}: TopBarProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [leadingWidth, setLeadingWidth] = useState(0);
  const [trailingWidth, setTrailingWidth] = useState(0);
  const [buttonState, setButtonState] = useState<
    "rest" | "hovered" | "pressed"
  >("rest");
  const centered = variant === "centerAligned";
  const large = variant === "large";
  // The left-aligned set binds accent/moderate; the others bind fg/link (same value).
  const actionToken =
    variant === "leftAligned" ? "semantic/accent/moderate" : "semantic/fg/link";
  const actionText =
    variant === "leftAligned"
      ? "text-semantic-accent-moderate"
      : "text-semantic-fg-link";
  const hasLeading = leadingAction !== "none";
  const hasTrailing =
    trailingAction !== "none" &&
    (trailingAction !== "icon" || (trailingIcons?.length ?? 0) > 0);
  const leadingStartsWithIcon =
    leadingAction === "icon" || leadingAction === "iconAndLabel";
  const trailingIsText =
    trailingAction === "label" || trailingAction === "button";

  const leading = hasLeading && (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={leadingLabel}
      accessibilityState={{ disabled: isLeadingDisabled }}
      disabled={isLeadingDisabled}
      onPress={isLeadingDisabled ? undefined : onLeadingPress}
      hitSlop={actionHitSlop}
      className="h-size-sm flex-row items-center"
    >
      {leadingStartsWithIcon && (
        <LeadingIcon
          accessible={false}
          size={actionIconSize}
          color={getTokenValue(
            isLeadingDisabled ? "semantic/fg/disabled" : actionToken,
            mode,
          )}
          strokeWidth={1.5}
        />
      )}
      {leadingAction !== "icon" && (
        <Text
          numberOfLines={1}
          className={[
            labelText,
            isLeadingDisabled ? "text-semantic-fg-disabled" : actionText,
          ].join(" ")}
        >
          {leadingLabel}
        </Text>
      )}
    </Pressable>
  );

  const trailing = hasTrailing && (
    <>
      {trailingAction === "label" && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={trailingLabel}
          onPress={onTrailingPress}
          hitSlop={actionHitSlop}
          className="h-size-sm justify-center"
        >
          <Text numberOfLines={1} className={[labelText, actionText].join(" ")}>
            {trailingLabel}
          </Text>
        </Pressable>
      )}
      {trailingAction === "icon" && (
        <View className="gap-space-2 flex-row">
          {trailingIcons?.map(({ icon: Icon, label, onPress }, index) => (
            <Pressable
              key={`${index}-${label}`}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={onPress}
              hitSlop={actionHitSlop}
              className="size-size-sm items-center justify-center"
            >
              <Icon
                accessible={false}
                size={actionIconSize}
                color={getTokenValue(actionToken, mode)}
                strokeWidth={1.5}
              />
            </Pressable>
          ))}
        </View>
      )}
      {trailingAction === "button" && (
        // Drawn in place: atoms may not import the Button atom. Matches Buttons - Small, primary, no icon.
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={trailingLabel}
          onPress={onTrailingPress}
          onHoverIn={() => setButtonState("hovered")}
          onHoverOut={() => setButtonState("rest")}
          onPressIn={() => setButtonState("pressed")}
          onPressOut={() => setButtonState("rest")}
          hitSlop={actionHitSlop}
          className={[
            "rounded-corner-radius-full px-space-4 py-space-2 h-size-sm items-center justify-center",
            buttonState === "pressed"
              ? "bg-semantic-accent-strong shadow-[0px_5px_0px_#692021]"
              : buttonState === "hovered"
                ? "bg-semantic-accent-bold shadow-[0px_5px_0px_#8F2828]"
                : "bg-semantic-accent-moderate shadow-[0px_5px_0px_#B62E2B]",
          ].join(" ")}
        >
          <Text
            numberOfLines={1}
            className="text-typography-font-size-md font-typography-font-weight-bold text-semantic-accent-on-accent font-sans leading-[16px]"
          >
            {trailingLabel}
          </Text>
        </Pressable>
      )}
    </>
  );

  const heading = (
    <Text
      accessibilityRole="header"
      accessibilityLabel={title}
      numberOfLines={large ? undefined : 1}
      ellipsizeMode="tail"
      className={[
        "font-typography-font-weight-bold text-semantic-fg-base font-sans",
        large
          ? "text-typography-font-size-2xl leading-[38.4px]"
          : "text-typography-font-size-lg leading-[18px]",
        centered ? "text-center" : "text-left",
        large ? "" : "min-w-0 flex-1",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {title}
    </Text>
  );

  const captionText =
    large && caption ? (
      <Text className="text-typography-font-size-md font-typography-font-weight-regular text-semantic-fg-muted font-sans leading-[24px]">
        {caption}
      </Text>
    ) : null;

  const root = [
    "bg-semantic-bg-canvas pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]",
    safeArea ? "pt-[env(safe-area-inset-top)]" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (large) {
    // A trailing action without a leading action has no Figma design yet.
    const hasRow = hasLeading || hasTrailing;
    return (
      <View {...props} className={root}>
        {hasRow && (
          <View
            className={[
              "py-space-3 pl-space-2 flex-row items-center",
              hasTrailing ? "justify-between" : "justify-start",
              trailingIsText ? "pr-space-4" : "pr-space-2",
            ].join(" ")}
          >
            {leading || <View />}
            {trailing}
          </View>
        )}
        <View
          className={
            hasRow
              ? "gap-space-1 px-space-4 pb-space-4"
              : "gap-space-1 p-space-4"
          }
        >
          {heading}
          {captionText}
        </View>
      </View>
    );
  }

  if (centered) {
    const side = Math.max(leadingWidth, trailingWidth);
    return (
      <View {...props} className={root}>
        <VariableContextProvider value={{ "--top-bar-side": side }}>
          <View
            className={[
              "h-space-16 gap-space-2 flex-row items-center",
              hasLeading && !leadingStartsWithIcon
                ? "px-space-3"
                : "px-space-2",
            ].join(" ")}
          >
            <View className="min-w-[var(--top-bar-side)] flex-row">
              <View
                onLayout={(event) =>
                  setLeadingWidth(event.nativeEvent.layout.width)
                }
              >
                {leading}
              </View>
            </View>
            {heading}
            <View className="min-w-[var(--top-bar-side)] flex-row justify-end">
              <View
                className="flex-row"
                onLayout={(event) =>
                  setTrailingWidth(event.nativeEvent.layout.width)
                }
              >
                {trailing}
              </View>
            </View>
          </View>
        </VariableContextProvider>
      </View>
    );
  }

  return (
    <View {...props} className={root}>
      <View
        className={[
          "h-space-16 gap-space-2 flex-row items-center",
          hasLeading ? "pl-space-2" : "pl-space-4",
          hasTrailing && !trailingIsText
            ? "pr-space-2"
            : hasLeading && !hasTrailing
              ? "pr-space-2"
              : "pr-space-4",
        ].join(" ")}
      >
        {leading}
        {heading}
        {trailing}
      </View>
    </View>
  );
}

export { TopBar };
export type {
  TopBarIconAction,
  TopBarLeadingAction,
  TopBarProps,
  TopBarTrailingAction,
  TopBarVariant,
};
