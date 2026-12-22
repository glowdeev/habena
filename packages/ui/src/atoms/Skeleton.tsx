import type { ComponentProps } from "react";

import { cn } from "../utils/cn";

type SkeletonRectanglesSize =
  "display" | "heading" | "body" | "fullWidthButton" | "regularButton";
type SkeletonImageSize =
  "1:1" | "3:2" | "2:3" | "4:3" | "3:4" | "5:4" | "4:5" | "16:9" | "9:16";
type SkeletonCircleSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

type SkeletonProps = Omit<ComponentProps<"div">, "children"> &
  (
    | { type?: "rectangles"; size?: SkeletonRectanglesSize }
    | { type: "image"; size?: SkeletonImageSize }
    | { type: "circle"; size?: SkeletonCircleSize }
  );

const rectanglesClasses: Record<SkeletonRectanglesSize, string> = {
  display: "h-[72px] w-full rounded-lg",
  heading: "h-[34px] w-full rounded-lg",
  body: "h-[14px] w-full rounded-lg",
  fullWidthButton: "h-size-lg w-full rounded-full",
  regularButton: "h-size-lg w-[160px] rounded-full",
};
const imageClasses: Record<SkeletonImageSize, string> = {
  "1:1": "aspect-square",
  "3:2": "aspect-[3/2]",
  "2:3": "aspect-[2/3]",
  "4:3": "aspect-[4/3]",
  "3:4": "aspect-[3/4]",
  "5:4": "aspect-[5/4]",
  "4:5": "aspect-[4/5]",
  "16:9": "aspect-[16/9]",
  "9:16": "aspect-[9/16]",
};
const circleClasses: Record<SkeletonCircleSize, string> = {
  xs: "size-size-xs",
  sm: "size-size-sm",
  md: "size-size-md",
  lg: "size-size-lg",
  xl: "size-size-xl",
  "2xl": "size-size-2xl",
};

// The specs define a solid fill; the pulse is web-only and stops under reduced motion.
function Skeleton(props: SkeletonProps) {
  const { type, size, className, ...rest } = props;
  const shapeClass =
    props.type === "circle"
      ? cn("shrink-0 rounded-full", circleClasses[props.size ?? "xs"])
      : props.type === "image"
        ? cn("w-full rounded-lg", imageClasses[props.size ?? "1:1"])
        : rectanglesClasses[props.size ?? "display"];

  return (
    <div
      data-slot="skeleton"
      data-type={type ?? "rectangles"}
      data-size={size}
      aria-hidden
      className={cn(
        "bg-semantic-bg-muted pointer-events-none max-w-full animate-pulse motion-reduce:animate-none",
        shapeClass,
        className,
      )}
      {...rest}
    />
  );
}

export { Skeleton };
export type {
  SkeletonCircleSize,
  SkeletonImageSize,
  SkeletonProps,
  SkeletonRectanglesSize,
};
