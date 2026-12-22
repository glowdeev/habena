import type { StyleProp, ViewStyle } from "react-native";
import { useState } from "react";
import {
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  View,
} from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import type { IconComponent } from "../../icons";

interface BreadcrumbItem {
  label: string;
}

interface BreadcrumbItemHasIcon extends BreadcrumbItem {
  /** Decorative 24 icon before the label. */
  icon: IconComponent;
}

interface BreadcrumbBaseProps<Item> {
  /** Ordered from the root ancestor to the current page; the last item is the current page. */
  items: readonly Item[];
  onItemPress?: (item: Item, index: number) => void;
  /** Spoken as the current crumb's state. Localize it. */
  currentPageLabel?: string;
  style?: StyleProp<ViewStyle>;
}

interface BreadcrumbTextProps extends BreadcrumbBaseProps<BreadcrumbItem> {
  /** Breadcrumb spec: text-only trail. */
  hasIcon?: false;
}

interface BreadcrumbHasIconProps extends BreadcrumbBaseProps<BreadcrumbItemHasIcon> {
  /** Breadcrumb - Has Icon spec: a 24 icon before every label. */
  hasIcon: true;
}

type BreadcrumbProps = BreadcrumbTextProps | BreadcrumbHasIconProps;

// includeFontPadding is Android-only and has no NativeWind v5 utility.
const textStyle = { includeFontPadding: false } as const;
// Extends the 14 or 24 tall crumb to the 48 dp minimum touch target.
const linkHitSlop = { top: 17, bottom: 17 };
const linkHasIconHitSlop = { top: 12, bottom: 12 };

function Breadcrumb(props: BreadcrumbProps) {
  const { items, hasIcon = false, currentPageLabel = "current page" } = props;
  const colorScheme = useColorScheme();
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const mode = colorScheme === "dark" ? "dark" : "light";
  const iconSize = getTokenValue("size/xs");

  function handlePress(index: number) {
    // Two branches so TypeScript pairs each item type with its own callback.
    if (props.hasIcon) {
      const item = props.items[index];
      if (item) props.onItemPress?.(item, index);
      return;
    }
    const item = props.items[index];
    if (item) props.onItemPress?.(item, index);
  }

  if (items.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessible={false}
      className="max-w-full grow-0"
      style={props.style}
      contentContainerClassName={
        hasIcon
          ? "flex-row items-center gap-space-4"
          : "flex-row items-center gap-space-2"
      }
    >
      {items.map((item, index) => {
        const current = index === items.length - 1;
        const hovered = !current && hoveredIndex === index;
        const Icon = hasIcon && "icon" in item ? item.icon : undefined;
        const labelClassName = [
          "font-sans text-typography-font-size-sm",
          hasIcon ? "leading-[21px]" : "leading-[14px]",
          current
            ? "text-semantic-fg-subtle"
            : hovered
              ? "text-semantic-accent-moderate"
              : "text-semantic-fg-base",
        ].join(" ");
        const content = (
          <>
            {Icon ? (
              <View
                accessible={false}
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                className="size-size-xs overflow-hidden"
              >
                <Icon
                  size={iconSize}
                  color={getTokenValue(
                    current
                      ? "semantic/fg/subtle"
                      : hovered
                        ? "semantic/accent/moderate"
                        : "semantic/fg/base",
                    mode,
                  )}
                />
              </View>
            ) : null}
            <Text
              accessible={false}
              className={labelClassName}
              numberOfLines={1}
              style={textStyle}
            >
              {item.label}
            </Text>
          </>
        );
        const rowClassName = hasIcon
          ? "flex-row items-center gap-space-1"
          : "flex-row items-center";

        if (current) {
          return (
            <View
              key={index}
              accessible
              accessibilityRole="text"
              accessibilityLabel={item.label}
              accessibilityValue={{ text: currentPageLabel }}
              className={rowClassName}
            >
              {content}
            </View>
          );
        }

        return (
          <View key={index} className="gap-space-2 flex-row items-center">
            <Pressable
              accessible
              accessibilityRole="link"
              accessibilityLabel={item.label}
              hitSlop={hasIcon ? linkHasIconHitSlop : linkHitSlop}
              onPress={() => handlePress(index)}
              onHoverIn={() => setHoveredIndex(index)}
              onHoverOut={() => setHoveredIndex(null)}
              className={rowClassName}
            >
              {content}
            </Pressable>
            <Text
              accessible={false}
              accessibilityElementsHidden
              importantForAccessibility="no"
              className={
                hasIcon
                  ? "text-semantic-border-muted text-typography-font-size-md font-sans leading-[24px]"
                  : "text-semantic-border-muted text-typography-font-size-sm font-sans leading-[14px]"
              }
              style={textStyle}
            >
              /
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

export { Breadcrumb };
export type {
  BreadcrumbHasIconProps,
  BreadcrumbItem,
  BreadcrumbItemHasIcon,
  BreadcrumbProps,
};
