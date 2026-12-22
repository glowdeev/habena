import type { ReactNode } from "react";
import type { ImageSourcePropType, ViewProps } from "react-native";
import { useState } from "react";
import { Image, Pressable, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons/iconTypes";
import { IconOutlineCheck, IconOutlineCircle } from "../../icons";

/** Figma sets: List, List - Has Padding, List - Card, List - Centered text. */
type ListVariant = "default" | "hasPadding" | "card" | "centeredText";
type ListLeadingContent = "none" | "avatar" | "icon";
type ListAction =
  "none" | "link" | "icon" | "button" | "switch" | "checkbox" | "radio";

interface ListProps extends Omit<ViewProps, "children"> {
  /** Selects the Figma set; the specs name no prop for it. */
  variant?: ListVariant;
  /** Not used by centeredText, which has no leading content. */
  leadingContent?: ListLeadingContent;
  /** Used when leadingContent is icon. Defaults to the circle placeholder. */
  leadingIcon?: IconComponent;
  label: string;
  caption?: string;
  /** Small bold label and supporting caption used by payment method rows. */
  compactText?: boolean;
  /** centeredText supports only none and icon. */
  action?: ListAction;
  /** Text of the trailing link or button. */
  actionLabel?: string;
  /** Used when action is icon. Defaults to the circle placeholder. */
  trailingIcon?: IconComponent;
  /** Checked state of a trailing switch, checkbox or radio. */
  isChecked?: boolean;
  /** Image of the leading avatar when leadingContent is avatar. */
  avatarSource?: ImageSourcePropType;
  /** No Figma design yet. Custom decorative node in the leading slot. */
  leading?: ReactNode;
  /** No Figma design yet. Dims the row and blocks every action. */
  disabled?: boolean;
  /** Makes the row a button. Not used for switch, checkbox or radio rows. */
  onPress?: () => void;
  /** Press handler of the trailing link or button. */
  onActionPress?: () => void;
  /** Change handler of a trailing switch, checkbox or radio. */
  onCheckedChange?: (isChecked: boolean) => void;
  /** Accessible name of the trailing link or button; defaults to actionLabel. */
  actionAccessibilityLabel?: string;
}

function List({
  variant = "default",
  leadingContent = "none",
  leadingIcon: LeadingIcon = IconOutlineCircle,
  label,
  caption,
  compactText = false,
  action = "none",
  actionLabel,
  trailingIcon: TrailingIcon = IconOutlineCircle,
  isChecked = false,
  avatarSource,
  leading,
  disabled = false,
  onPress,
  onActionPress,
  onCheckedChange,
  actionAccessibilityLabel,
  accessibilityLabel,
  accessibilityHint,
  className,
  ...props
}: ListProps) {
  const scheme = useColorScheme();
  const [focused, setFocused] = useState(false);
  const [actionFocused, setActionFocused] = useState(false);
  const mode = scheme === "dark" ? "dark" : "light";
  const centered = variant === "centeredText";
  const hasCaption = caption !== undefined && caption.length > 0;
  const selection =
    !centered &&
    (action === "switch" || action === "checkbox" || action === "radio");
  const separateAction =
    !centered && (action === "link" || action === "button");
  const showTrailingIcon = action === "icon";
  const interactive = selection ? onCheckedChange !== undefined : !!onPress;
  const blocked = disabled || !interactive;
  const actionBlocked = disabled || !onActionPress;
  const role = selection
    ? action === "radio"
      ? "radio"
      : action === "checkbox"
        ? "checkbox"
        : "switch"
    : onPress
      ? "button"
      : "text";
  const name =
    accessibilityLabel ??
    [label, hasCaption ? caption : undefined].filter(Boolean).join(", ");
  const resolvedActionLabel =
    actionLabel ?? (action === "link" ? "Action" : "Button");
  const textColor = disabled
    ? "text-semantic-fg-disabled"
    : "text-semantic-fg-base";
  const captionColor = disabled
    ? "text-semantic-fg-disabled"
    : centered
      ? "text-semantic-fg-subtle"
      : "text-semantic-fg-muted";
  const feedback = blocked
    ? ""
    : [
        "active:bg-semantic-bg-interactive-primary",
        focused && "bg-semantic-bg-interactive-primary",
      ]
        .filter(Boolean)
        .join(" ");
  const labelText = (
    <Text
      className={`${textColor} ${compactText ? "text-typography-font-size-sm font-typography-font-weight-bold" : "text-typography-font-size-md font-typography-font-weight-regular"} font-sans ${centered ? "self-stretch text-center" : ""}`}
      // Android ignores the leading utility and adds font padding to each line.
      style={{ lineHeight: compactText ? 18 : 16, includeFontPadding: false }}
    >
      {label}
    </Text>
  );
  const captionText = hasCaption && (
    <Text
      className={`${captionColor} ${compactText ? "text-typography-font-size-xs" : "text-typography-font-size-sm"} font-typography-font-weight-regular font-sans ${centered ? "self-stretch text-center" : ""}`}
      style={{ lineHeight: 14, includeFontPadding: false }}
    >
      {caption}
    </Text>
  );
  const trailingIcon = (
    <TrailingIcon
      size={24}
      color={getTokenValue(
        disabled
          ? "semantic/fg/disabled"
          : compactText
            ? "semantic/fg/base"
            : "semantic/fg/subtle",
        mode,
      )}
    />
  );

  function handlePress() {
    if (blocked) return;
    if (selection) {
      if (action !== "radio" || !isChecked) onCheckedChange?.(!isChecked);
    } else onPress?.();
  }

  if (centered) {
    const inset = hasCaption || showTrailingIcon;
    return (
      <View
        {...props}
        className={[
          "bg-semantic-bg-surface rounded-corner-radius-md overflow-hidden",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <Pressable
          accessible
          accessibilityRole={onPress ? "button" : "text"}
          accessibilityLabel={name}
          accessibilityHint={accessibilityHint}
          accessibilityState={onPress ? { disabled: blocked } : undefined}
          disabled={onPress ? blocked : undefined}
          onPress={onPress ? handlePress : undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`min-h-space-16 gap-space-2 justify-center py-[13px] ${inset ? "px-space-4" : ""} ${feedback}`}
        >
          {labelText}
          {captionText}
          {showTrailingIcon && (
            <View
              accessibilityElementsHidden
              importantForAccessibility="no-hide-descendants"
              className="left-space-4 absolute inset-y-0 justify-center"
            >
              {trailingIcon}
            </View>
          )}
        </Pressable>
      </View>
    );
  }

  const inset = variant !== "default";
  const textGap = compactText
    ? "gap-space-1"
    : variant === "card" ||
        (variant === "hasPadding" && leadingContent !== "none")
      ? "gap-space-2"
      : "gap-[10px]";
  const accent = disabled
    ? "bg-semantic-bg-disabled border-semantic-border-disabled"
    : "bg-semantic-accent-moderate border-semantic-accent-moderate";
  const control =
    action === "switch" ? (
      <View
        className={`h-size-sm w-space-14 rounded-corner-radius-full justify-center p-[2px] ${isChecked ? "items-end" : "items-start"} ${disabled ? "bg-semantic-bg-disabled" : isChecked ? "bg-semantic-accent-moderate" : "bg-semantic-bg-interactive-primary"}`}
      >
        <View
          className={`rounded-corner-radius-full h-[28px] w-[28px] ${disabled ? "bg-semantic-fg-disabled" : "bg-semantic-accent-on-accent"}`}
        />
      </View>
    ) : action === "checkbox" ? (
      <View
        className={`h-size-xs w-size-xs rounded-corner-radius-sm items-center justify-center border ${isChecked ? accent : disabled ? "bg-semantic-bg-disabled border-semantic-border-disabled" : "border-semantic-border-subtle"}`}
      >
        {isChecked && (
          <IconOutlineCheck
            size={15}
            color={getTokenValue(
              disabled ? "semantic/fg/disabled" : "semantic/accent/on-accent",
              mode,
            )}
          />
        )}
      </View>
    ) : action === "radio" ? (
      <View
        className={`h-size-xs w-size-xs rounded-corner-radius-full items-center justify-center border ${isChecked ? accent : disabled ? "bg-semantic-bg-disabled border-semantic-border-disabled" : "border-semantic-border-muted"}`}
      >
        {isChecked && (
          <View
            className={`rounded-corner-radius-full h-space-2 w-space-2 ${disabled ? "bg-semantic-fg-disabled" : "bg-semantic-accent-on-accent"}`}
          />
        )}
      </View>
    ) : showTrailingIcon ? (
      trailingIcon
    ) : null;
  const leadingNode =
    leading ??
    (leadingContent === "avatar" ? (
      avatarSource !== undefined ? (
        <Image
          source={avatarSource}
          className="h-size-md w-size-md rounded-corner-radius-full"
        />
      ) : (
        <View className="h-size-md w-size-md rounded-corner-radius-full bg-semantic-bg-muted" />
      )
    ) : leadingContent === "icon" ? (
      <LeadingIcon
        size={24}
        color={getTokenValue(
          disabled ? "semantic/fg/disabled" : "semantic/fg/base",
          mode,
        )}
      />
    ) : null);

  return (
    <View
      {...props}
      className={[
        "flex-row items-stretch",
        variant === "card" &&
          "bg-semantic-bg-surface rounded-corner-radius-md overflow-hidden",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Pressable
        accessible
        accessibilityRole={role}
        accessibilityLabel={name}
        accessibilityHint={accessibilityHint}
        accessibilityState={
          role === "text"
            ? undefined
            : {
                disabled: blocked,
                ...(selection ? { checked: isChecked } : {}),
              }
        }
        disabled={role === "text" ? undefined : blocked}
        onPress={role === "text" ? undefined : handlePress}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className={`${compactText ? "gap-space-3 min-h-[68px]" : "min-h-space-16 gap-space-4"} py-space-3 min-w-0 flex-1 flex-row items-center ${inset ? "pl-space-4" : ""} ${inset && !separateAction ? "pr-space-4" : ""} ${feedback}`}
      >
        {leadingNode !== null && (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="shrink-0"
          >
            {leadingNode}
          </View>
        )}
        <View className={`min-w-0 flex-1 justify-center ${textGap}`}>
          {labelText}
          {captionText}
        </View>
        {control !== null && (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            className="shrink-0"
          >
            {control}
          </View>
        )}
      </Pressable>
      {separateAction && (
        <Pressable
          accessibilityRole={action === "link" ? "link" : "button"}
          accessibilityLabel={actionAccessibilityLabel ?? resolvedActionLabel}
          accessibilityState={{ disabled: actionBlocked }}
          disabled={actionBlocked}
          onPress={actionBlocked ? undefined : onActionPress}
          onFocus={() => setActionFocused(true)}
          onBlur={() => setActionFocused(false)}
          className={`pl-space-4 max-w-[45%] shrink-0 justify-center ${inset ? "pr-space-4" : ""}`}
        >
          {({ pressed }) =>
            action === "link" ? (
              <Text
                className={`text-typography-font-size-md font-typography-font-weight-medium font-sans leading-[20px] ${disabled ? "text-semantic-fg-disabled" : pressed ? "text-semantic-accent-strong" : "text-semantic-accent-moderate"} ${actionFocused ? "underline" : ""}`}
              >
                {resolvedActionLabel}
              </Text>
            ) : (
              <View
                className={`h-size-sm px-space-4 rounded-corner-radius-full items-center justify-center ${disabled ? "bg-semantic-bg-disabled" : pressed ? "bg-semantic-accent-strong" : "bg-semantic-accent-moderate"}`}
                // The Primary depth shadow has no theme shadow utility, as in the Button atom.
                style={
                  disabled
                    ? undefined
                    : {
                        boxShadow: [
                          {
                            offsetX: 0,
                            offsetY: 5,
                            blurRadius: 0,
                            color: getTokenValue(
                              pressed
                                ? "semantic/accent/intense"
                                : "semantic/accent/bold",
                              mode,
                            ),
                          },
                        ],
                      }
                }
              >
                <Text
                  className={`text-typography-font-size-md font-typography-font-weight-bold font-sans leading-[16px] ${disabled ? "text-semantic-fg-disabled" : "text-semantic-accent-on-accent"}`}
                  numberOfLines={1}
                >
                  {resolvedActionLabel}
                </Text>
              </View>
            )
          }
        </Pressable>
      )}
    </View>
  );
}

export { List };
export type { ListAction, ListLeadingContent, ListProps, ListVariant };
