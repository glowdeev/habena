import type { ViewProps } from "react-native";
import { Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";
import {
  IconOutlineCancel,
  IconOutlineCheck,
  IconOutlineCircleWarning,
  IconOutlineInfoCircle,
} from "../../icons";

type BadgeType = "status" | "notifications";
type BadgeStatus = "success" | "error" | "warning" | "info";
type BadgeContrast = "low" | "high";
type BadgeLeadingIcon = "none" | "icon";
type BadgeSize = "large" | "medium" | "small";

interface BadgeStatusProps extends Omit<ViewProps, "children"> {
  type?: "status";
  status?: BadgeStatus;
  contrast?: BadgeContrast;
  leadingIcon?: BadgeLeadingIcon;
  label: string;
}

interface BadgeNotificationsProps extends Omit<ViewProps, "children"> {
  type: "notifications";
  size?: BadgeSize;
  /** Visible count at large and medium; only the accessible name at small. */
  label?: string;
}

type BadgeProps = BadgeStatusProps | BadgeNotificationsProps;

const statusIcons: Record<BadgeStatus, IconComponent> = {
  success: IconOutlineCheck,
  error: IconOutlineCancel,
  warning: IconOutlineCircleWarning,
  info: IconOutlineInfoCircle,
};

const statusClasses: Record<
  BadgeStatus,
  Record<BadgeContrast, { container: string; label: string }>
> = {
  success: {
    low: {
      container: "bg-semantic-bg-success",
      label: "text-semantic-fg-success",
    },
    high: {
      container: "bg-semantic-bg-success-contrast",
      label: "text-semantic-fg-static-light",
    },
  },
  error: {
    low: {
      container: "bg-semantic-bg-error",
      label: "text-semantic-fg-error",
    },
    high: {
      container: "bg-semantic-bg-error-contrast",
      label: "text-semantic-fg-static-light",
    },
  },
  warning: {
    low: {
      container: "bg-semantic-bg-warning",
      label: "text-semantic-fg-warning",
    },
    high: {
      container: "bg-semantic-bg-warning-contrast",
      label: "text-semantic-fg-static-dark",
    },
  },
  info: {
    low: {
      container: "bg-semantic-bg-info",
      label: "text-semantic-fg-info",
    },
    high: {
      container: "bg-semantic-bg-info-contrast",
      label: "text-semantic-fg-static-light",
    },
  },
};

const statusIconTokens = {
  success: { low: "semantic/fg/success", high: "semantic/fg/static-light" },
  error: { low: "semantic/fg/error", high: "semantic/fg/static-light" },
  warning: { low: "semantic/fg/warning", high: "semantic/fg/static-dark" },
  info: { low: "semantic/fg/info", high: "semantic/fg/static-light" },
} as const;

const notificationClasses: Record<
  Exclude<BadgeSize, "small">,
  { container: string; label: string }
> = {
  large: {
    container:
      "h-size-sm min-w-size-sm items-center justify-center px-[11.5px] py-space-2",
    label:
      "text-typography-font-size-md font-typography-font-weight-bold leading-[16px]",
  },
  medium: {
    container:
      "h-size-2xs min-w-size-2xs items-center px-[5px] pt-[3px] pb-space-1",
    label: "text-[9px] font-typography-font-weight-medium leading-[9px]",
  },
};

function Badge(props: BadgeProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";

  if (props.type === "notifications") {
    const {
      type: _type,
      size = "large",
      label,
      accessibilityLabel,
      className,
      ...nativeProps
    } = props;
    const isSmall = size === "small";
    const classes = isSmall ? undefined : notificationClasses[size];

    return (
      <View
        {...nativeProps}
        accessible
        accessibilityRole="text"
        accessibilityLabel={accessibilityLabel ?? label}
        className={[
          "bg-semantic-bg-notification self-start overflow-hidden",
          isSmall
            ? "w-space-2 h-space-2 rounded-corner-radius-full"
            : `rounded-corner-radius-xl ${classes?.container ?? ""}`,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {classes && label !== undefined ? (
          <Text
            accessible={false}
            numberOfLines={1}
            className={`text-semantic-fg-static-light text-center font-sans ${classes.label}`}
            // includeFontPadding is an Android-only Text prop with no NativeWind class.
            style={{ includeFontPadding: false }}
          >
            {label}
          </Text>
        ) : null}
      </View>
    );
  }

  const {
    type: _type,
    status = "success",
    contrast = "low",
    leadingIcon = "none",
    label,
    accessibilityLabel,
    className,
    ...nativeProps
  } = props;
  const classes = statusClasses[status][contrast];
  const Icon = leadingIcon === "icon" ? statusIcons[status] : undefined;

  return (
    <View
      {...nativeProps}
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? label}
      className={[
        "rounded-corner-radius-xl px-space-4 py-space-2 flex-row items-center self-start overflow-hidden",
        Icon ? "gap-space-2" : undefined,
        classes.container,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {Icon ? (
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="h-size-2xs w-size-2xs"
        >
          <Icon
            size={getTokenValue("size/2xs")}
            color={getTokenValue(statusIconTokens[status][contrast], mode)}
          />
        </View>
      ) : null}
      <Text
        accessible={false}
        numberOfLines={1}
        className={`text-typography-font-size-md font-typography-font-weight-bold font-sans leading-[16px] ${classes.label}`}
        // includeFontPadding is an Android-only Text prop with no NativeWind class.
        style={{ includeFontPadding: false }}
      >
        {label}
      </Text>
    </View>
  );
}

export { Badge };
export type {
  BadgeContrast,
  BadgeLeadingIcon,
  BadgeProps,
  BadgeSize,
  BadgeStatus,
  BadgeType,
};
