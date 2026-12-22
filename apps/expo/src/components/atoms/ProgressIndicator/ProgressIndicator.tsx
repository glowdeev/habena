import type { ViewProps } from "react-native";
import { Text, useColorScheme, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface ProgressIndicatorProps extends ViewProps {
  value: number;
  /** Selects the ProgressIndicatorBar or ProgressIndicatorCircular spec; the specs name no selector prop. */
  variant?: "bar" | "circular";
  showLabel?: boolean;
  label?: string;
}

function ProgressIndicator({
  value,
  variant = "bar",
  showLabel = false,
  label,
  accessibilityLabel = "Progress",
  className,
  ...props
}: ProgressIndicatorProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";
  const progress = Number.isNaN(value) ? 0 : Math.max(0, Math.min(100, value));
  const track = getTokenValue("semantic/bg/muted", mode);
  const fill = getTokenValue("semantic/accent/moderate", mode);
  const circular = variant === "circular";
  const circumference = 2 * Math.PI * 57;
  const caption = label ?? `${Math.round(progress)}%`;

  return (
    <View
      {...props}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: progress }}
      className={[
        circular
          ? "h-[120px] w-[120px] items-center justify-center"
          : "gap-space-2 w-full",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {circular ? (
        <View className="absolute inset-0">
          <Svg
            width={120}
            height={120}
            viewBox="0 0 120 120"
            accessible={false}
          >
            <Circle
              cx={60}
              cy={60}
              r={57}
              stroke={track}
              strokeWidth={6}
              fill="none"
            />
            {progress > 0 && (
              <Circle
                cx={60}
                cy={60}
                r={57}
                stroke={fill}
                strokeWidth={6}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={`${circumference} ${circumference}`}
                strokeDashoffset={circumference * (1 - progress / 100)}
                rotation={-90}
                origin="60,60"
              />
            )}
          </Svg>
        </View>
      ) : (
        <View className="bg-semantic-bg-muted h-space-2 rounded-corner-radius-full overflow-hidden">
          <View
            className="bg-semantic-accent-moderate rounded-corner-radius-full h-full"
            // The width follows the runtime value; class names cannot interpolate it.
            style={{ width: `${progress}%` }}
          />
        </View>
      )}
      {showLabel && (
        <Text
          accessible={false}
          numberOfLines={1}
          adjustsFontSizeToFit
          className={
            circular
              ? "text-semantic-fg-base font-typography-font-weight-bold text-typography-font-size-xl px-space-3 max-w-full font-sans leading-[28.8px]"
              : "text-semantic-fg-base font-typography-font-weight-bold text-typography-font-size-lg max-w-full font-sans leading-[18px]"
          }
        >
          {caption}
        </Text>
      )}
    </View>
  );
}

export { ProgressIndicator };
export type { ProgressIndicatorProps };
