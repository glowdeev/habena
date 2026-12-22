import type { ComponentProps, ReactNode } from "react";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  useColorScheme,
  View,
} from "react-native";

import type { TokenName } from "@acme/tailwind-config/tokens";
import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";
import {
  IconSocialButtonApple,
  IconSocialButtonAppleWhite,
  IconSocialButtonFacebookWhite,
  IconSocialButtonGoogle,
} from "../../icons";

type ButtonHierarchy =
  | "primary"
  | "secondary"
  | "tertiary"
  | "text"
  | "destructive"
  // No Figma design yet.
  | "neutral"
  // No Figma design yet.
  | "muted";
/** The Buttons - Small, Medium, Large and Full width Figma sets. */
type ButtonSize = "small" | "medium" | "large" | "fullWidth";
type ButtonIconPosition = "none" | "leading" | "trailing" | "iconOnly";
type ButtonProvider = "apple" | "google" | "facebook";
type ButtonLayout = "block" | "dynamic" | "iconOnly";

type Interaction = "rest" | "hovered" | "pressed" | "focused";
type ColorToken = Extract<TokenName, `semantic/${string}`>;

interface HierarchyLook {
  fill: Record<Interaction | "loading", string>;
  text: string;
  foreground: ColorToken;
  spinner: ColorToken;
  border?: string;
  /** Depth shadow per interaction; Figma uses tokens or raw hex values. */
  shadow?: Record<Interaction, { token: ColorToken } | { hex: string }>;
  focusRing?: string;
}

interface ButtonProps extends Omit<
  ComponentProps<typeof Pressable>,
  "children" | "disabled"
> {
  /** Visible text, and the accessible name when the text is hidden. */
  label: string;
  hierarchy?: ButtonHierarchy;
  size?: ButtonSize;
  iconPosition?: ButtonIconPosition;
  /** Icon from the icon library. Required when iconPosition is not none. */
  icon?: IconComponent;
  /** Renders a custom icon in the icon slot instead of `icon`. */
  renderIcon?: (props: { size: number; color: string }) => ReactNode;
  /** Not used with `provider`: the single sign-on set has no loading design. */
  isLoading?: boolean;
  isDisabled?: boolean;
  /** Not used with `provider`: the single sign-on set has no skeleton design. */
  isSkeleton?: boolean;
  /**
   * Makes this a Buttons - Single Sign On button. `hierarchy`, `size`,
   * `iconPosition` and `icon` do not apply to it.
   */
  provider?: ButtonProvider;
  /** Single sign-on shape; only used with `provider`. */
  layout?: ButtonLayout;
}

const focusRing = "rgba(114, 87, 255, 0.3)";

const hierarchies: Record<ButtonHierarchy, HierarchyLook> = {
  primary: {
    fill: {
      rest: "bg-semantic-accent-moderate",
      hovered: "bg-semantic-accent-bold",
      pressed: "bg-semantic-accent-strong",
      focused: "bg-semantic-accent-moderate",
      loading: "bg-semantic-accent-subtle",
    },
    text: "text-semantic-accent-on-accent",
    foreground: "semantic/accent/on-accent",
    spinner: "semantic/accent/bold",
    shadow: {
      rest: { token: "semantic/accent/bold" },
      hovered: { token: "semantic/accent/strong" },
      pressed: { token: "semantic/accent/intense" },
      focused: { token: "semantic/accent/bold" },
    },
  },
  secondary: {
    fill: {
      rest: "bg-semantic-accent-subtle",
      hovered: "bg-semantic-accent-muted",
      pressed: "bg-semantic-accent-dim",
      focused: "bg-semantic-accent-subtle",
      loading: "bg-semantic-accent-subtle",
    },
    text: "text-semantic-accent-bold",
    foreground: "semantic/accent/bold",
    spinner: "semantic/accent/bold",
    shadow: {
      rest: { hex: "#EDD9CC" },
      hovered: { hex: "#D8BCAF" },
      pressed: { hex: "#D8BCAF" },
      focused: { hex: "#EDD9CC" },
    },
    focusRing,
  },
  tertiary: {
    fill: {
      rest: "bg-transparent",
      hovered: "bg-semantic-accent-subtle",
      pressed: "bg-semantic-accent-muted",
      focused: "bg-semantic-bg-canvas",
      loading: "bg-transparent",
    },
    text: "text-semantic-accent-bold",
    foreground: "semantic/accent/bold",
    spinner: "semantic/accent/bold",
    border: "border-semantic-accent-bold",
    focusRing,
  },
  text: {
    fill: {
      rest: "bg-transparent",
      hovered: "bg-semantic-accent-subtle",
      pressed: "bg-semantic-accent-muted",
      focused: "bg-semantic-bg-canvas",
      loading: "bg-transparent",
    },
    text: "text-semantic-accent-bold",
    foreground: "semantic/accent/bold",
    spinner: "semantic/accent/bold",
    focusRing,
  },
  destructive: {
    fill: {
      rest: "bg-semantic-bg-danger-primary",
      hovered: "bg-semantic-bg-danger-secondary",
      pressed: "bg-semantic-bg-danger-tertiary",
      focused: "bg-semantic-bg-danger-primary",
      // No Figma design yet.
      loading: "bg-semantic-accent-subtle",
    },
    text: "text-semantic-accent-on-accent",
    foreground: "semantic/accent/on-accent",
    spinner: "semantic/accent/bold",
    focusRing: "rgba(255, 82, 38, 0.3)",
  },
  neutral: {
    fill: {
      rest: "bg-semantic-bg-surface",
      hovered: "bg-semantic-bg-muted",
      pressed: "bg-semantic-bg-muted",
      focused: "bg-semantic-bg-surface",
      loading: "bg-semantic-accent-subtle",
    },
    text: "text-semantic-fg-base",
    foreground: "semantic/fg/base",
    spinner: "semantic/accent/bold",
    focusRing,
  },
  muted: {
    fill: {
      rest: "bg-semantic-bg-muted",
      hovered: "bg-semantic-bg-interactive-secondary",
      pressed: "bg-semantic-bg-interactive-tertiary",
      focused: "bg-semantic-bg-muted",
      loading: "bg-semantic-bg-muted",
    },
    text: "text-semantic-fg-base",
    foreground: "semantic/fg/base",
    spinner: "semantic/fg/base",
    focusRing,
  },
};

const providers = {
  apple: {
    fill: {
      rest: "bg-semantic-social-apple-primary",
      hovered: "bg-semantic-social-apple-secondary",
      pressed: "bg-semantic-social-apple-tertiary",
      focused: "bg-semantic-social-apple-primary",
    },
    text: "text-semantic-fg-on-contrast",
  },
  google: {
    fill: {
      rest: "bg-semantic-social-google-primary",
      hovered: "bg-semantic-social-google-secondary",
      pressed: "bg-semantic-social-google-tertiary",
      focused: "bg-semantic-social-google-primary",
    },
    text: "text-semantic-fg-static-dark",
  },
  facebook: {
    fill: {
      rest: "bg-semantic-social-facebook-primary",
      hovered: "bg-semantic-social-facebook-secondary",
      pressed: "bg-semantic-social-facebook-tertiary",
      focused: "bg-semantic-social-facebook-primary",
    },
    text: "text-semantic-accent-on-accent",
  },
} as const;

/** Padding and gaps per Figma set; heights come from padding plus content. */
const sizes = {
  small: {
    none: "py-space-2 px-space-4",
    leading: "py-space-2 ps-space-2 pe-space-3 gap-space-1",
    trailing: "py-space-2 ps-space-3 pe-space-2 gap-space-1",
    iconOnly: "p-space-2",
    loading: "py-[6px] px-[11px]",
    skeleton: "h-size-sm w-[117px]",
    icon: 16,
    spinner: 20,
    hitSlop: 8,
  },
  medium: {
    none: "py-space-3 px-space-6",
    leading: "py-space-2 px-space-6 gap-space-1",
    trailing: "py-space-2 ps-space-6 pe-[20px] gap-space-1",
    iconOnly: "p-space-2",
    loading: "py-space-2 px-space-6",
    skeleton: "h-size-md w-[117px]",
    icon: 24,
    spinner: 24,
    hitSlop: 4,
  },
  large: {
    none: "py-space-4 px-space-8",
    leading: "py-space-3 px-space-8 gap-space-2",
    trailing: "py-space-3 px-space-8 gap-space-2",
    iconOnly: "p-space-3",
    loading: "py-space-3 px-space-8",
    skeleton: "h-size-lg w-[117px]",
    icon: 24,
    spinner: 24,
    hitSlop: 0,
  },
  fullWidth: {
    none: "h-size-lg",
    leading: "h-size-lg gap-space-2",
    trailing: "h-size-lg gap-space-2",
    // No Figma design yet: the full-width set has no icon-only option.
    iconOnly: "h-size-lg",
    loading: "h-size-lg",
    skeleton: "h-size-lg w-full",
    icon: 24,
    spinner: 24,
    hitSlop: 0,
  },
} as const;

const ssoLayouts = {
  block: "h-size-lg w-full self-stretch",
  dynamic: "py-space-3 px-space-8 gap-space-2 self-start",
  iconOnly: "p-space-3 self-start",
} as const;

const labelClassName =
  "text-typography-font-size-md font-typography-font-weight-bold shrink text-center font-sans leading-none";

// A blocked press stops here instead of reaching any handler.
function ignorePress() {
  return undefined;
}

function Button({
  label,
  hierarchy = "primary",
  size = "medium",
  iconPosition = "none",
  icon: Icon,
  renderIcon,
  isLoading: isLoadingProp = false,
  isDisabled: isDisabledProp = false,
  isSkeleton: isSkeletonProp = false,
  provider,
  layout = "block",
  accessibilityLabel = label,
  accessibilityState,
  className,
  style,
  hitSlop,
  onPress,
  onLongPress,
  onPressIn,
  onPressOut,
  onFocus,
  onBlur,
  onHoverIn,
  onHoverOut,
  ...props
}: ButtonProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  // Priority from the spec: isSkeleton → isLoading → isDisabled → rest.
  const isSkeleton = !provider && isSkeletonProp;
  const isLoading = !provider && !isSkeleton && isLoadingProp;
  const isDisabled = !isSkeleton && !isLoading && isDisabledProp;
  const isBlocked = isSkeleton || isLoading || isDisabled;
  const interaction: Interaction = pressed
    ? "pressed"
    : hovered
      ? "hovered"
      : focused
        ? "focused"
        : "rest";
  const isFocused = focused && !isBlocked;

  const look = hierarchies[hierarchy];
  const metrics = sizes[size];
  const SocialLogo =
    provider === "google"
      ? IconSocialButtonGoogle
      : provider === "facebook"
        ? IconSocialButtonFacebookWhite
        : provider === "apple"
          ? mode === "dark"
            ? IconSocialButtonApple
            : IconSocialButtonAppleWhite
          : undefined;
  const isIconOnly = provider
    ? layout === "iconOnly"
    : iconPosition === "iconOnly";
  const color = getTokenValue(
    isDisabled ? "semantic/fg/disabled" : look.foreground,
    mode,
  );
  const renderedIcon =
    !provider && iconPosition !== "none"
      ? (renderIcon?.({ size: metrics.icon, color }) ??
        (Icon && <Icon size={metrics.icon} color={color} />))
      : null;
  const decorative = {
    accessible: false,
    accessibilityElementsHidden: true,
    importantForAccessibility: "no-hide-descendants",
  } as const;

  const containerClassName = provider
    ? [
        ssoLayouts[layout],
        isDisabled
          ? "bg-semantic-bg-disabled"
          : providers[provider].fill[interaction],
      ]
    : [
        size === "fullWidth" ? "w-full self-stretch" : "self-start",
        isSkeleton
          ? metrics.skeleton
          : isLoading
            ? metrics.loading
            : metrics[iconPosition],
        isSkeleton
          ? "bg-semantic-bg-muted"
          : isDisabled
            ? "bg-semantic-bg-disabled"
            : isLoading
              ? look.fill.loading
              : look.fill[interaction],
      ];

  const shadow =
    !provider && !isDisabled && !isSkeleton
      ? look.shadow?.[isLoading ? "rest" : interaction]
      : undefined;
  const ring = isFocused
    ? provider
      ? focusRing
      : // Figma draws no ring on these focused variants.
        (size === "fullWidth" && hierarchy === "secondary") ||
          (size === "large" &&
            isIconOnly &&
            (hierarchy === "secondary" || hierarchy === "destructive"))
        ? undefined
        : look.focusRing
    : undefined;

  const spinner = (
    <ActivityIndicator
      color={getTokenValue(look.spinner, mode)}
      size={metrics.spinner}
      accessible={false}
    />
  );

  return (
    <Pressable
      {...props}
      accessible={isSkeleton ? false : props.accessible}
      accessibilityRole={isSkeleton ? undefined : "button"}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{
        ...accessibilityState,
        disabled: isDisabled || accessibilityState?.disabled === true,
        busy: isLoading || accessibilityState?.busy === true,
      }}
      accessibilityElementsHidden={isSkeleton}
      importantForAccessibility={isSkeleton ? "no-hide-descendants" : "auto"}
      // Loading stays focusable and announces busy; it only blocks the action.
      disabled={isDisabled || isSkeleton}
      hitSlop={hitSlop ?? (provider ? 0 : metrics.hitSlop)}
      onPress={isBlocked ? ignorePress : onPress}
      onLongPress={isBlocked ? ignorePress : onLongPress}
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
        "rounded-corner-radius-full flex-row items-center justify-center",
        ...containerClassName,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[
        {
          // boxShadow stays in style: the depth shadows use hard-coded hex
          // values or runtime token values, and the theme has no shadow
          // utilities for Figma's effect styles.
          boxShadow: [
            ...(shadow
              ? [
                  {
                    offsetX: 0,
                    offsetY: 5,
                    blurRadius: 0,
                    color:
                      "token" in shadow
                        ? getTokenValue(shadow.token, mode)
                        : shadow.hex,
                  },
                ]
              : []),
            ...(ring
              ? [
                  {
                    offsetX: 0,
                    offsetY: 0,
                    blurRadius: 0,
                    spreadDistance: 4,
                    color: ring,
                  },
                ]
              : []),
          ],
        },
        typeof style === "function" ? style({ pressed, hovered }) : style,
      ]}
    >
      {/* Figma's 1px border is inside the shape, so it must not add size. */}
      {!provider && !isSkeleton && look.border ? (
        <View
          {...decorative}
          pointerEvents="none"
          className={[
            "rounded-corner-radius-full absolute inset-0 border",
            isDisabled ? "border-semantic-fg-disabled" : look.border,
          ].join(" ")}
        />
      ) : null}
      {isSkeleton ? null : provider ? (
        <>
          {SocialLogo ? (
            <View
              {...decorative}
              className={
                layout === "block" ? "left-space-4 top-space-3 absolute" : ""
              }
            >
              <SocialLogo
                size={24}
                // The generated logo paints fixed brand colors, so the
                // disabled grey logo cannot be set by a prop or a class.
                opacity={isDisabled ? 0.5 : 1}
              />
            </View>
          ) : null}
          {!isIconOnly && (
            <Text
              className={[
                labelClassName,
                isDisabled
                  ? "text-semantic-fg-disabled"
                  : providers[provider].text,
              ].join(" ")}
              numberOfLines={1}
              // NativeWind has no utility for Android's includeFontPadding.
              style={{ includeFontPadding: false }}
            >
              {label}
            </Text>
          )}
        </>
      ) : isLoading ? (
        size === "large" ? (
          // The large loading button keeps the width of its labelled state.
          <View {...decorative} className="h-size-xs justify-center">
            <Text
              className={`${labelClassName} opacity-0`}
              numberOfLines={1}
              // NativeWind has no utility for Android's includeFontPadding.
              style={{ includeFontPadding: false }}
            >
              {label}
            </Text>
            <View className="absolute inset-0 items-center justify-center">
              {spinner}
            </View>
          </View>
        ) : (
          <View {...decorative}>{spinner}</View>
        )
      ) : (
        <>
          {renderedIcon && iconPosition !== "trailing" ? (
            <View {...decorative}>{renderedIcon}</View>
          ) : null}
          {!isIconOnly && (
            <Text
              className={[
                labelClassName,
                isDisabled ? "text-semantic-fg-disabled" : look.text,
              ].join(" ")}
              numberOfLines={1}
              // NativeWind has no utility for Android's includeFontPadding.
              style={{ includeFontPadding: false }}
            >
              {label}
            </Text>
          )}
          {renderedIcon && iconPosition === "trailing" ? (
            <View {...decorative}>{renderedIcon}</View>
          ) : null}
        </>
      )}
    </Pressable>
  );
}

export { Button };
export type {
  ButtonHierarchy,
  ButtonIconPosition,
  ButtonLayout,
  ButtonProps,
  ButtonProvider,
  ButtonSize,
};
