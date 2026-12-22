import type { ComponentProps } from "react";
import { Text, View } from "react-native";

type DividerVariant = "thin" | "thick" | "inset" | "label";

interface DividerProps extends Omit<ComponentProps<typeof View>, "children"> {
  /** The design's four horizontal separator variants. */
  variant?: DividerVariant;
  /** Used by the label variant; empty text leaves a decorative inset line. */
  label?: string;
}

function Divider({
  variant = "thin",
  label = "OR",
  accessibilityLabel,
  className,
  style,
  ...props
}: DividerProps) {
  const hasLabel = variant === "label" && label.trim().length > 0;
  const isInset = variant === "inset" || variant === "label";

  return (
    <View
      {...props}
      accessible={hasLabel}
      accessibilityRole={hasLabel ? "text" : undefined}
      accessibilityLabel={hasLabel ? (accessibilityLabel ?? label) : undefined}
      accessibilityElementsHidden={!hasLabel}
      importantForAccessibility={hasLabel ? "auto" : "no-hide-descendants"}
      className={[
        "self-stretch",
        isInset && "px-space-4",
        hasLabel && "gap-space-4 flex-row items-center",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      <View
        accessible={false}
        className={
          variant === "thick"
            ? "bg-semantic-bg-subtle h-space-3"
            : hasLabel
              ? "bg-semantic-bg-muted h-px min-w-px flex-1"
              : "bg-semantic-bg-muted h-px"
        }
      />
      {hasLabel && (
        <>
          <Text
            accessible={false}
            className="text-typography-font-size-xs font-typography-font-weight-bold text-semantic-fg-subtle shrink text-center font-sans leading-[12px]"
            numberOfLines={1}
            // includeFontPadding is an Android-only text prop with no NativeWind class.
            style={{ includeFontPadding: false }}
          >
            {label}
          </Text>
          <View
            accessible={false}
            className="bg-semantic-bg-muted h-px min-w-px flex-1"
          />
        </>
      )}
    </View>
  );
}

export { Divider };
export type { DividerProps, DividerVariant };
