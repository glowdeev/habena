import type { ReactNode } from "react";
import type { ViewProps } from "react-native";
import { Pressable, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface TabItem {
  value: string;
  label: string;
  accessibilityLabel?: string;
  /** Any item with an icon switches the row to the Tabs with Icon layout. */
  icon?: (props: {
    color: string;
    size: number;
    selected: boolean;
  }) => ReactNode;
}
interface TabsProps extends ViewProps {
  items: readonly TabItem[];
  value: string;
  onValueChange?: (value: string) => void;
}

function Tabs({ items, value, onValueChange, className, ...props }: TabsProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const withIcon = items.some((item) => item.icon);

  if (items.length === 0) return null;

  return (
    <View
      {...props}
      className={["w-full flex-row", className].filter(Boolean).join(" ")}
      accessibilityRole="tablist"
    >
      {items.map((item) => {
        const selected = item.value === value;
        const color = getTokenValue(
          selected ? "semantic/accent/moderate" : "semantic/fg/subtle",
          mode,
        );
        return (
          <Pressable
            key={item.value}
            accessibilityRole="tab"
            accessibilityLabel={item.accessibilityLabel ?? item.label}
            accessibilityState={{ selected }}
            onPress={() => {
              if (!selected) onValueChange?.(item.value);
            }}
            className={[
              "h-size-lg min-w-0 flex-1",
              withIcon ? "pt-space-3 gap-[11px]" : "pt-space-4 gap-[15px]",
            ].join(" ")}
          >
            {withIcon ? (
              <View
                accessible={false}
                className="gap-space-1 h-size-xs flex-row items-center justify-center"
              >
                {item.icon && (
                  <View
                    accessible={false}
                    importantForAccessibility="no-hide-descendants"
                    className="size-size-xs"
                  >
                    {item.icon({
                      color,
                      size: getTokenValue("size/xs"),
                      selected,
                    })}
                  </View>
                )}
                <Text
                  numberOfLines={1}
                  className={[
                    "text-typography-font-size-md font-typography-font-weight-bold shrink font-sans leading-[16px]",
                    selected
                      ? "text-semantic-accent-moderate"
                      : "text-semantic-fg-subtle",
                  ].join(" ")}
                >
                  {item.label}
                </Text>
              </View>
            ) : (
              <Text
                numberOfLines={1}
                className={[
                  "text-typography-font-size-md font-typography-font-weight-bold text-center font-sans leading-[16px]",
                  selected
                    ? "text-semantic-accent-moderate"
                    : "text-semantic-fg-subtle",
                ].join(" ")}
              >
                {item.label}
              </Text>
            )}
            <View
              accessible={false}
              className={[
                "h-px w-full rounded-[0.5px]",
                selected
                  ? "bg-semantic-accent-moderate"
                  : "bg-semantic-border-subtle",
              ].join(" ")}
            />
          </Pressable>
        );
      })}
    </View>
  );
}

export { Tabs };
export type { TabsProps, TabItem };
