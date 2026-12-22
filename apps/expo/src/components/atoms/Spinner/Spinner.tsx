import type { ComponentProps } from "react";
import { ActivityIndicator, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

interface SpinnerProps extends Omit<ComponentProps<typeof View>, "children"> {
  size?: "small" | "large";
}

function Spinner({
  size = "large",
  accessibilityLabel = "Loading",
  className,
  ...props
}: SpinnerProps) {
  const mode = useColorScheme() === "dark" ? "dark" : "light";

  return (
    <View
      {...props}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ busy: true }}
      accessibilityLiveRegion="polite"
      className={[
        "min-h-size-lg flex-1 items-center justify-center self-stretch",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <ActivityIndicator
        color={getTokenValue("semantic/accent/bold", mode)}
        size={size}
        accessible={false}
      />
    </View>
  );
}

export { Spinner };
export type { SpinnerProps };
