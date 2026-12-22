import type { DimensionValue, ViewProps } from "react-native";
import { View } from "react-native";

type SkeletonRectanglesSize =
  "display" | "heading" | "body" | "fullWidthButton" | "regularButton";
type SkeletonImageSize =
  "1:1" | "3:2" | "2:3" | "4:3" | "3:4" | "5:4" | "4:5" | "16:9" | "9:16";
type SkeletonCircleSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

interface SkeletonBaseProps extends Omit<ViewProps, "children"> {
  /** No Figma design yet. Overrides the width of the size preset. */
  width?: DimensionValue;
  /** No Figma design yet. Overrides the height of the size preset. */
  height?: DimensionValue;
}

type SkeletonProps = SkeletonBaseProps &
  (
    | {
        variant?: "rectangles";
        size?: SkeletonRectanglesSize;
        aspectRatio?: never;
      }
    | {
        variant: "image";
        size?: SkeletonImageSize;
        /** No Figma design yet. A free ratio that overrides `size`. */
        aspectRatio?: number;
      }
    | { variant: "circle"; size?: SkeletonCircleSize; aspectRatio?: never }
  );

const rectanglesClasses: Record<SkeletonRectanglesSize, string> = {
  display: "h-[72px] w-full",
  heading: "h-[34px] w-full",
  body: "h-[14px] w-full",
  fullWidthButton: "h-[48px] w-full",
  regularButton: "h-[48px] w-[160px]",
};
const imageClasses: Record<SkeletonImageSize, string> = {
  "1:1": "aspect-square w-full",
  "3:2": "aspect-[3/2] w-full",
  "2:3": "aspect-[2/3] w-full",
  "4:3": "aspect-[4/3] w-full",
  "3:4": "aspect-[3/4] w-full",
  "5:4": "aspect-[5/4] w-full",
  "4:5": "aspect-[4/5] w-full",
  "16:9": "aspect-[16/9] w-full",
  "9:16": "aspect-[9/16] w-full",
};
const circleClasses: Record<SkeletonCircleSize, string> = {
  xs: "size-size-xs",
  sm: "size-size-sm",
  md: "size-size-md",
  lg: "size-size-lg",
  xl: "size-size-xl",
  "2xl": "size-size-2xl",
};
const callerRadiusPattern = /(^|\s)rounded(-|\s|$)/;

function Skeleton({
  variant,
  size,
  width,
  height,
  aspectRatio,
  className,
  style,
  ...props
}: SkeletonProps) {
  const shapeClass =
    variant === "circle"
      ? circleClasses[size ?? "xs"]
      : variant === "image"
        ? // A fixed height replaces the ratio, as before the spec sizes.
          height === undefined
          ? imageClasses[size ?? "1:1"]
          : "w-full"
        : rectanglesClasses[size ?? "display"];
  const radiusClass =
    variant === "circle" ||
    size === "fullWidthButton" ||
    size === "regularButton"
      ? "rounded-corner-radius-full"
      : "rounded-corner-radius-lg";
  // Conflicting classes resolve by stylesheet order, so a caller radius replaces ours.
  const hasCallerRadius = callerRadiusPattern.test(className ?? "");
  // Runtime size props cannot be static classes; omit undefined keys so the preset class stays.
  const overrides = {
    ...(width === undefined ? {} : { width }),
    ...(height === undefined ? {} : { height }),
    ...(aspectRatio === undefined ? {} : { aspectRatio }),
  };

  return (
    <View
      {...props}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      aria-hidden
      pointerEvents="none"
      className={[
        "bg-semantic-bg-muted max-w-full",
        shapeClass,
        hasCallerRadius ? undefined : radiusClass,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[overrides, style]}
    />
  );
}

export { Skeleton };
export type {
  SkeletonProps,
  SkeletonRectanglesSize,
  SkeletonImageSize,
  SkeletonCircleSize,
};
