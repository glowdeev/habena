import type { ViewProps } from "react-native";
import { useEffect, useRef } from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";
import { IconOutlineChevronRight, IconOutlineCircle } from "../../icons";

type SnackbarVariant = "subtle" | "contrast" | "accent";
type SnackbarDismissReason = "action" | "timeout";

interface SnackbarBaseProps extends ViewProps {
  message: string;
  caption?: string;
  /** Selects the Figma set: Snackbar - Subtle, Contrast or Accent. */
  variant?: SnackbarVariant;
  leadingIcon?: "none" | "icon";
  icon?: IconComponent;
  /** Auto-dismiss delay in ms; 0 keeps the snackbar until it is dismissed. */
  duration?: number;
  onDismiss?: (reason: SnackbarDismissReason) => void;
}

type SnackbarProps = SnackbarBaseProps &
  (
    | {
        action?: "none";
        actionLabel?: undefined;
        actionDisabled?: undefined;
        onAction?: undefined;
      }
    | {
        action: "text" | "icon";
        /** Visible text for a text action; the accessible name of both kinds. */
        actionLabel: string;
        /** No Figma design yet. */
        actionDisabled?: boolean;
        onAction?: () => void;
      }
  );

const surface = {
  subtle: "bg-semantic-bg-subtle",
  contrast: "bg-semantic-bg-contrast",
  accent: "bg-semantic-accent-moderate",
};
const textColor = {
  subtle: "text-semantic-fg-base",
  contrast: "text-semantic-fg-on-contrast",
  accent: "text-semantic-fg-static-light",
};
const actionTextColor = {
  subtle: "text-semantic-accent-moderate",
  contrast: "text-semantic-accent-dim",
  accent: "text-semantic-fg-static-light",
};
const iconToken = {
  subtle: "semantic/fg/base",
  contrast: "semantic/fg/on-contrast",
  accent: "semantic/fg/static-light",
} as const;
const trailingIconToken = {
  subtle: "semantic/fg/base",
  contrast: "semantic/accent/dim",
  accent: "semantic/fg/static-light",
} as const;

function Snackbar({
  message,
  caption,
  variant = "contrast",
  leadingIcon = "none",
  icon: LeadingIcon = IconOutlineCircle,
  action = "none",
  actionLabel,
  actionDisabled = false,
  onAction,
  duration = 0,
  onDismiss,
  className,
  ...props
}: SnackbarProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const dismiss = useRef(onDismiss);
  const announcement = caption ? `${message}. ${caption}` : message;

  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!Number.isFinite(duration) || duration <= 0) return;
    const timer = setTimeout(() => dismiss.current?.("timeout"), duration);
    return () => clearTimeout(timer);
  }, [duration, message]);

  useEffect(() => {
    // React Native has no iOS live region; post the same text instead.
    if (Platform.OS !== "ios") return;
    AccessibilityInfo.announceForAccessibilityWithOptions(announcement, {
      queue: true,
    });
  }, [announcement]);

  return (
    <View
      {...props}
      className={[
        "rounded-corner-radius-md gap-space-4 px-space-4 py-space-3 w-full flex-row items-center",
        surface[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {leadingIcon === "icon" ? (
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <LeadingIcon
            size={24}
            strokeWidth={1.5}
            color={getTokenValue(iconToken[variant], mode)}
          />
        </View>
      ) : null}
      <View
        accessible
        accessibilityLabel={announcement}
        accessibilityLiveRegion="polite"
        className="min-w-0 flex-1"
      >
        <Text
          className={`text-typography-font-size-md font-sans leading-[24px] ${textColor[variant]}`}
        >
          {message}
        </Text>
        {caption ? (
          <Text
            className={`text-typography-font-size-sm font-sans leading-[21px] ${textColor[variant]}`}
          >
            {caption}
          </Text>
        ) : null}
      </View>
      {action !== "none" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          accessibilityState={{ disabled: actionDisabled }}
          disabled={actionDisabled}
          hitSlop={12}
          onPress={() => {
            onAction?.();
            onDismiss?.("action");
          }}
          className={`max-w-[40%] ${actionDisabled ? "opacity-50" : "active:opacity-70"}`}
        >
          {action === "icon" ? (
            <IconOutlineChevronRight
              accessible={false}
              size={24}
              strokeWidth={1.5}
              color={getTokenValue(trailingIconToken[variant], mode)}
            />
          ) : (
            <Text
              className={`text-typography-font-size-md font-typography-font-weight-bold font-sans leading-[16px] ${actionTextColor[variant]}`}
            >
              {actionLabel}
            </Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

export { Snackbar };
export type { SnackbarDismissReason, SnackbarProps, SnackbarVariant };
