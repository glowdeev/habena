import { useEffect } from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineCancel } from "../../icons";

type ToastVariant = "error" | "success" | "warning" | "info";

interface ToastProps {
  variant?: ToastVariant;
  title?: string;
  message: string;
  /** The dismiss control is always shown; the owner removes the toast. */
  onDismiss: () => void;
}

const toastBackground = {
  error: "bg-semantic-bg-error",
  success: "bg-semantic-bg-success",
  warning: "bg-semantic-bg-warning",
  info: "bg-semantic-bg-info",
};
const toastTitle = {
  error: "text-semantic-fg-error",
  success: "text-semantic-fg-success",
  warning: "text-semantic-fg-warning",
  info: "text-semantic-fg-info",
};

function Toast({ variant = "error", title, message, onDismiss }: ToastProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const assertive = variant === "error" || variant === "warning";
  const announcement = title ? `${title}. ${message}` : message;

  useEffect(() => {
    // React Native has no iOS live region; post the same text instead.
    if (Platform.OS !== "ios") return;
    AccessibilityInfo.announceForAccessibilityWithOptions(announcement, {
      queue: !assertive,
    });
  }, [announcement, assertive]);

  return (
    <View
      className={`rounded-corner-radius-lg gap-space-3 px-space-4 py-space-3 flex-row items-center shadow-[0px_4px_16px_rgba(0,0,0,0.12)] ${toastBackground[variant]}`}
    >
      <View
        accessible
        accessibilityLabel={announcement}
        accessibilityLiveRegion={assertive ? "assertive" : "polite"}
        className="gap-space-1 min-w-0 flex-1"
      >
        {title ? (
          <Text
            className={`text-typography-font-size-sm font-typography-font-weight-bold font-sans leading-[14px] ${toastTitle[variant]}`}
          >
            {title}
          </Text>
        ) : null}
        <Text className="text-typography-font-size-sm text-semantic-fg-base font-sans leading-[21px]">
          {message}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Dismiss"
        hitSlop={12}
        onPress={onDismiss}
        className="size-[20px] items-center justify-center"
      >
        <IconOutlineCancel
          accessible={false}
          size={20}
          color={getTokenValue("semantic/fg/base", mode)}
        />
      </Pressable>
    </View>
  );
}

export { Toast };
export type { ToastProps, ToastVariant };
