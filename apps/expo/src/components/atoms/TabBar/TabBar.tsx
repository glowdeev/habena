import type { ReactNode } from "react";
import type { ViewProps } from "react-native";
import { useContext } from "react";
import { Pressable, Text, useColorScheme, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface TabBarIconProps {
  selected: boolean;
  color: string;
  size: number;
}

interface TabBarItem {
  key: string;
  label: string;
  renderIcon: (props: TabBarIconProps) => ReactNode;
  badge?: number | "dot";
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

interface TabBarProps extends Omit<ViewProps, "children"> {
  items: readonly TabBarItem[];
  value: string;
  onValueChange: (value: string) => void;
  /** true = Tab Bars - Has Label; false = Tab Bars - No Label. */
  showLabels?: boolean;
  /** Disable when the containing navigator already handles the bottom inset. */
  safeArea?: boolean;
  bottomInset?: number;
}

function TabBar({
  items,
  value,
  onValueChange,
  showLabels = true,
  safeArea = true,
  bottomInset,
  accessibilityLabel,
  className,
  style,
  ...props
}: TabBarProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const insets = useContext(SafeAreaInsetsContext);
  const iconSize = getTokenValue("size/xs");
  const inset = safeArea ? Math.max(0, bottomInset ?? insets?.bottom ?? 0) : 0;

  if (items.length === 0) return null;

  return (
    <View
      {...props}
      className={[
        "bg-semantic-bg-canvas border-t-semantic-border-subtle border-t-[1px]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      // The bottom inset is a runtime safe-area measurement.
      style={[{ paddingBottom: inset }, style]}
    >
      <View
        role="tablist"
        accessibilityLabel={accessibilityLabel}
        className="flex-row"
      >
        {items.map((item) => {
          const selected = item.key === value;
          const color = getTokenValue(
            selected ? "semantic/accent/moderate" : "semantic/fg/subtle",
            mode,
          );
          const count =
            typeof item.badge === "number" && Number.isFinite(item.badge)
              ? Math.max(0, Math.floor(item.badge))
              : 0;
          const isDot = item.badge === "dot";
          const hasBadge = isDot || count > 0;
          const badgeDescription = isDot
            ? ", new activity"
            : count > 0
              ? `, ${count} ${count === 1 ? "notification" : "notifications"}`
              : "";

          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityLabel={`${item.accessibilityLabel ?? item.label}${badgeDescription}`}
              accessibilityHint={item.accessibilityHint}
              accessibilityState={{ selected }}
              onPress={() => onValueChange(item.key)}
              className="bg-semantic-bg-canvas gap-space-1 py-space-2 h-space-14 min-w-0 flex-1 items-center justify-center"
            >
              <View
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                pointerEvents="none"
                className="size-size-xs"
              >
                {item.renderIcon({ selected, color, size: iconSize })}
                {hasBadge && (
                  <View
                    className={[
                      "bg-semantic-bg-notification rounded-corner-radius-full absolute",
                      isDot
                        ? "top-[-4px] left-[20px] size-[8px]"
                        : [
                            "min-w-[16px] items-center px-[5px] pt-[3px] pb-[4px]",
                            showLabels
                              ? "top-[-4px] left-[16px]"
                              : "top-[-8px] left-[12px]",
                          ].join(" "),
                    ].join(" ")}
                  >
                    {!isDot && (
                      <Text className="font-typography-font-weight-medium text-semantic-fg-static-light font-sans text-[9px] leading-[9px]">
                        {count > 99 ? "99+" : count}
                      </Text>
                    )}
                  </View>
                )}
              </View>
              {showLabels && (
                <Text
                  numberOfLines={1}
                  className={[
                    "text-typography-font-size-xs self-stretch text-center font-sans leading-[12px]",
                    selected
                      ? "font-typography-font-weight-bold text-semantic-accent-moderate"
                      : "font-typography-font-weight-regular text-semantic-fg-subtle",
                  ].join(" ")}
                >
                  {item.label}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export { TabBar };
export type { TabBarIconProps, TabBarItem, TabBarProps };
