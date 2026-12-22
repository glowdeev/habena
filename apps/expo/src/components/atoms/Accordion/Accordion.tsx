import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { useLayoutEffect, useState } from "react";
import { Pressable, Text, useColorScheme, View } from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineChevronDown } from "../../icons";

type AccordionVariant = "list" | "card";

interface AccordionProps {
  title: string;
  // Strings use the spec body/sm text. No Figma design yet for custom node content.
  content: ReactNode;
  // Selects the AccordionList or AccordionCard spec.
  variant?: AccordionVariant;
  isExpanded?: boolean;
  // No Figma design yet.
  defaultExpanded?: boolean;
  onExpandedChange?: (isExpanded: boolean) => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
  className?: string;
  style?: StyleProp<ViewStyle>;
}

const accordionTransition = {
  duration: 220,
  reduceMotion: ReduceMotion.System,
};

function Accordion({
  title,
  content,
  variant = "list",
  isExpanded: controlledExpanded,
  defaultExpanded = false,
  onExpandedChange,
  accessibilityLabel = title,
  accessibilityHint,
  testID,
  className,
  style,
}: AccordionProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = controlledExpanded ?? internalExpanded;
  const [keepContentMounted, setKeepContentMounted] = useState(isExpanded);
  const progress = useSharedValue(isExpanded ? 1 : 0);
  const contentHeight = useSharedValue<number | null>(isExpanded ? null : 0);
  const revealStyle = useAnimatedStyle(() => {
    const height = contentHeight.get();
    return { height: height === null ? undefined : height * progress.get() };
  });
  const contentStyle = useAnimatedStyle(() => ({
    position: contentHeight.get() === null ? "relative" : "absolute",
  }));
  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${180 * progress.get()}deg` }],
  }));
  const isCard = variant === "card";
  const dividerWidth = getTokenValue("stroke/stroke");
  // The list gap is 15 in Figma: the 16 spacing minus the divider stroke.
  const listContentGap = getTokenValue("spacing/space-4") - dividerWidth;

  if (isExpanded && !keepContentMounted) setKeepContentMounted(true);

  useLayoutEffect(() => {
    let cancelled = false;

    function finishCollapse() {
      if (!cancelled) setKeepContentMounted(false);
    }

    progress.set(
      withTiming(isExpanded ? 1 : 0, accordionTransition, (finished) => {
        if (finished && !isExpanded) scheduleOnRN(finishCollapse);
      }),
    );

    return () => {
      cancelled = true;
    };
  }, [isExpanded, progress]);

  return (
    <View
      className={[
        "w-full",
        isCard ? "bg-semantic-bg-surface rounded-corner-radius-md" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[
        isCard && {
          // Figma's shadow/elevation/low is an effect style with no theme token or class.
          boxShadow: [
            {
              offsetX: 0,
              offsetY: 0,
              blurRadius: 1,
              color: "rgba(20, 20, 20, 0.12)",
            },
            {
              offsetX: 0,
              offsetY: 1,
              blurRadius: 8,
              color: "rgba(20, 20, 20, 0.08)",
            },
          ],
        },
        style,
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ expanded: isExpanded }}
        testID={testID}
        onPress={() => {
          const nextExpanded = !isExpanded;
          if (controlledExpanded === undefined)
            setInternalExpanded(nextExpanded);
          onExpandedChange?.(nextExpanded);
        }}
        className={[
          "gap-space-4 pt-space-4 flex-row items-center",
          isCard ? "px-space-4" : "",
          isExpanded && isCard ? "pb-space-3" : "",
          isExpanded ? "" : "pb-space-4",
        ]
          .filter(Boolean)
          .join(" ")}
        // The list gap derives from the stroke token, which has no padding utility.
        style={isExpanded && !isCard ? { paddingBottom: listContentGap } : null}
      >
        <Text
          className="text-typography-font-size-md font-typography-font-weight-bold text-semantic-fg-base min-w-0 flex-1 font-sans"
          // The theme has no line-height utility; React Native needs an absolute value.
          style={{
            includeFontPadding: false,
            lineHeight: getTokenValue("typography/font-size/md") * 1.2,
          }}
        >
          {title}
        </Text>
        <Animated.View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={chevronStyle}
        >
          <IconOutlineChevronDown
            size={getTokenValue("size/xs")}
            color={getTokenValue("semantic/accent/moderate", mode)}
            strokeWidth={1.5}
          />
        </Animated.View>
      </Pressable>
      <Animated.View
        accessibilityElementsHidden={!isExpanded}
        importantForAccessibility={isExpanded ? "auto" : "no-hide-descendants"}
        pointerEvents={isExpanded ? "auto" : "none"}
        className="overflow-hidden"
        style={revealStyle}
      >
        {keepContentMounted && (
          <Animated.View
            className={[
              "inset-x-0 top-0",
              isCard ? "px-space-4 pb-space-4" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onLayout={(event) =>
              contentHeight.set(event.nativeEvent.layout.height)
            }
            // The list gap derives from the stroke token, which has no padding utility.
            style={[
              isCard ? null : { paddingBottom: listContentGap },
              contentStyle,
            ]}
          >
            {typeof content === "string" || typeof content === "number" ? (
              <Text
                className="text-typography-font-size-sm font-typography-font-weight-regular text-semantic-fg-base font-sans"
                style={{
                  includeFontPadding: false,
                  lineHeight: getTokenValue("typography/font-size/sm") * 1.5,
                }}
              >
                {content}
              </Text>
            ) : (
              content
            )}
          </Animated.View>
        )}
      </Animated.View>
      {!isCard && (
        <View
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="bg-semantic-bg-muted"
          // The stroke token changes per theme block and has no height utility.
          style={{ height: dividerWidth }}
        />
      )}
    </View>
  );
}

export { Accordion };
export type { AccordionProps, AccordionVariant };
