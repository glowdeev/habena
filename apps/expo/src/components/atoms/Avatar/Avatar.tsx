import type { ComponentProps } from "react";
import type { ImageSourcePropType } from "react-native";
import { useState } from "react";
import { Image, Text, useColorScheme, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import { IconOutlineUser01 } from "../../icons";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarFallback = "initial" | "icon";

interface AvatarProps extends Omit<ComponentProps<typeof View>, "children"> {
  /** The full accessible name; its first letter is the initial fallback. */
  name?: string;
  /** An image URL, or a local asset or image source object. */
  source?: string | ImageSourcePropType | null;
  size?: AvatarSize;
  fallback?: AvatarFallback;
  onLoad?: ComponentProps<typeof Image>["onLoad"];
  onError?: ComponentProps<typeof Image>["onError"];
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: "w-size-xs h-size-xs",
  sm: "w-size-sm h-size-sm",
  md: "w-size-md h-size-md",
  lg: "w-size-lg h-size-lg",
  xl: "w-size-xl h-size-xl",
  "2xl": "w-size-2xl h-size-2xl",
};

// Heading styles 6 to 2 at a 120% line height; xl and 2xl share heading2 in the design.
const initialClasses: Record<AvatarSize, string> = {
  xs: "text-typography-font-size-xs leading-[14.4px]",
  sm: "text-typography-font-size-sm leading-[16.8px]",
  md: "text-typography-font-size-md leading-[19.2px]",
  lg: "text-typography-font-size-lg leading-[21.6px]",
  xl: "text-typography-font-size-xl leading-[28.8px]",
  "2xl": "text-typography-font-size-xl leading-[28.8px]",
};

function Avatar({
  name,
  source: sourceProp,
  size = "xs",
  fallback = "initial",
  onLoad,
  onError,
  accessibilityLabel,
  className,
  ...props
}: AvatarProps) {
  const scheme = useColorScheme();
  const source =
    typeof sourceProp === "string" ? { uri: sourceProp } : sourceProp;
  const sourceKey = JSON.stringify(source ?? null);
  const [imageState, setImageState] = useState<{
    key: string;
    status: "loading" | "loaded" | "error";
  }>({ key: sourceKey, status: "loading" });

  const mode = scheme === "dark" ? "dark" : "light";
  const trimmedName = name?.trim();
  const initial = Array.from(trimmedName ?? "")[0]?.toUpperCase();
  const showInitial = fallback === "initial" && initial;
  const showImage = source != null && imageState.status !== "error";
  const showFallback = !showImage || imageState.status !== "loaded";

  // Reset by source value, so a new object with the same URI does not retry forever.
  if (imageState.key !== sourceKey) {
    setImageState({ key: sourceKey, status: "loading" });
  }

  return (
    <View
      {...props}
      accessible
      accessibilityRole="image"
      accessibilityLabel={
        accessibilityLabel ??
        (trimmedName?.length ? trimmedName : "User avatar")
      }
      className={[
        "rounded-corner-radius-full bg-semantic-accent-subtle shrink-0 items-center justify-center overflow-hidden",
        sizeClasses[size],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <View
        accessible={false}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="h-full w-full items-center justify-center"
      >
        {showFallback &&
          (showInitial ? (
            <Text
              className={`font-typography-font-weight-bold text-semantic-accent-moderate text-center font-sans ${initialClasses[size]}`}
              accessible={false}
              numberOfLines={1}
              maxFontSizeMultiplier={1.5}
              // includeFontPadding is an Android-only Text prop with no NativeWind class.
              style={{ includeFontPadding: false }}
            >
              {initial}
            </Text>
          ) : (
            <IconOutlineUser01
              accessible={false}
              size={getTokenValue(`size/${size}`) / 2}
              color={getTokenValue("semantic/accent/moderate", mode)}
            />
          ))}
        {showImage && (
          <Image
            key={sourceKey}
            source={source}
            accessible={false}
            resizeMode="cover"
            onLoad={(event) => {
              setImageState((current) =>
                current.key === sourceKey
                  ? { key: sourceKey, status: "loaded" }
                  : current,
              );
              onLoad?.(event);
            }}
            onError={(event) => {
              setImageState((current) =>
                current.key === sourceKey
                  ? { key: sourceKey, status: "error" }
                  : current,
              );
              onError?.(event);
            }}
            className="absolute h-full w-full"
          />
        )}
      </View>
    </View>
  );
}

export { Avatar };
export type { AvatarFallback, AvatarProps, AvatarSize };
