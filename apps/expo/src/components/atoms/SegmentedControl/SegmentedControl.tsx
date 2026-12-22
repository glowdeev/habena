import type { ViewProps } from "react-native";
import { I18nManager, Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  withTiming,
} from "react-native-reanimated";
import { VariableContextProvider } from "nativewind";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface SegmentOption {
  value: string;
  label: string;
  accessibilityLabel?: string;
}
interface SegmentedControlProps extends ViewProps {
  options: readonly SegmentOption[];
  value: string;
  onValueChange?: (value: string) => void;
  /** `surface` is the Figma design. `accent` and `muted`: No Figma design yet. */
  variant?: "surface" | "accent" | "muted";
}

const selectionTransition = {
  duration: 220,
  easing: Easing.out(Easing.cubic),
  reduceMotion: ReduceMotion.System,
};

function SegmentedControl({
  options,
  value,
  onValueChange,
  variant = "surface",
  style,
  accessibilityLabel,
  ...props
}: SegmentedControlProps) {
  const selectedIndex = options.findIndex((option) => option.value === value);
  const lastIndex = Math.max(0, options.length - 1);
  const direction = I18nManager.isRTL ? -1 : 1;
  const position = useDerivedValue(() =>
    withTiming(Math.max(0, selectedIndex), selectionTransition),
  );
  const indicatorStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: `${Math.min(position.get(), lastIndex) * direction * 100}%`,
      },
    ],
  }));
  const accent = variant === "accent";
  const muted = variant === "muted";
  const labelSize = getTokenValue(
    variant === "surface"
      ? "typography/font-size/xs"
      : "typography/font-size/sm",
  );

  if (options.length === 0) return null;
  const segmentWidth = 100 / options.length;

  const indicator = selectedIndex >= 0 && (
    <VariableContextProvider
      value={{
        "--segment-width": `${segmentWidth}%`,
      }}
    >
      <Animated.View
        accessible={false}
        pointerEvents="none"
        // NativeWind classes cannot read a Reanimated shared value on the UI thread.
        style={indicatorStyle}
        className={[
          "rounded-corner-radius-full absolute inset-y-0 start-0 w-[var(--segment-width)]",
          accent
            ? "bg-semantic-accent-moderate"
            : "bg-semantic-bg-surface shadow-[0px_1px_8px_rgba(20,20,20,0.08),0px_0px_1px_rgba(20,20,20,0.12)]",
        ].join(" ")}
      />
    </VariableContextProvider>
  );

  return (
    <View
      {...props}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      className={[
        muted ? "bg-semantic-bg-muted" : "bg-semantic-bg-subtle",
        accent ? "h-[36px]" : "",
        props.className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          height: accent
            ? undefined
            : getTokenValue(muted ? "spacing/space-10" : "size/sm"),
          width: "100%",
          padding: getTokenValue(muted ? "spacing/space-1" : "stroke/stroke-2"),
          borderRadius: getTokenValue("corner-radius/full"),
        },
        style,
      ]}
    >
      <View className="h-full flex-1 flex-row">
        {indicator}
        {options.map((option, index) => {
          const selected = index === selectedIndex;
          const divider =
            index > 0 && !selected && options[index - 1]?.value !== value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="tab"
              accessibilityLabel={option.accessibilityLabel ?? option.label}
              accessibilityState={{ selected }}
              hitSlop={{ top: 8, bottom: 8 }}
              onPress={() => {
                if (!selected) onValueChange?.(option.value);
              }}
              className="rounded-corner-radius-full h-full min-w-0 flex-1 items-center justify-center"
            >
              {divider && (
                <View
                  accessible={false}
                  className="bg-semantic-border-muted absolute left-0 h-[20px] w-[0.5px]"
                />
              )}
              <Text
                numberOfLines={1}
                className={
                  accent
                    ? selected
                      ? "text-semantic-accent-on-accent"
                      : "text-semantic-fg-base"
                    : selected
                      ? "text-semantic-fg-link"
                      : muted
                        ? "text-semantic-fg-muted"
                        : "text-semantic-fg-subtle"
                }
                style={{
                  maxWidth: "100%",
                  paddingHorizontal: getTokenValue("spacing/space-2"),
                  fontFamily: getTokenValue("typography/font-family/primary"),
                  fontWeight: getTokenValue("typography/font-weight/bold"),
                  fontSize: labelSize,
                  lineHeight: labelSize,
                  includeFontPadding: muted ? false : undefined,
                  textAlign: "center",
                }}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export { SegmentedControl };
export type { SegmentedControlProps, SegmentOption };
