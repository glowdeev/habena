"use client";

import type { ComponentProps } from "react";
import { Avatar as AvatarPrimitive } from "radix-ui";

import { IconOutlineUser01 } from "../icons/outline/users/IconOutlineUser01";
import { cn } from "../utils/cn";

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
type AvatarFallback = "initial" | "icon";

interface AvatarProps extends Omit<
  ComponentProps<typeof AvatarPrimitive.Root>,
  "children"
> {
  /** Full name: the accessible name, and its first letter is the initial fallback. */
  name?: string;
  /** Image URL. The fallback shows while it loads or when it fails. */
  src?: string | null;
  size?: AvatarSize;
  fallback?: AvatarFallback;
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: "size-size-xs",
  sm: "size-size-sm",
  md: "size-size-md",
  lg: "size-size-lg",
  xl: "size-size-xl",
  "2xl": "size-size-2xl",
};

// Heading styles at a 120% line height; xl and 2xl share heading2 in the design.
const initialClasses: Record<AvatarSize, string> = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-xl",
};

const iconClasses: Record<AvatarSize, string> = {
  xs: "size-space-3",
  sm: "size-size-2xs",
  md: "size-[20px]",
  lg: "size-size-xs",
  xl: "size-size-sm",
  "2xl": "size-size-md",
};

function Avatar({
  name,
  src,
  size = "xs",
  fallback = "initial",
  className,
  "aria-label": ariaLabel,
  ...props
}: AvatarProps) {
  const trimmedName = name?.trim();
  const initial = Array.from(trimmedName ?? "")[0]?.toUpperCase();
  const showInitial = fallback === "initial" && initial !== undefined;

  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      role="img"
      aria-label={
        ariaLabel ?? (trimmedName?.length ? trimmedName : "User avatar")
      }
      className={cn(
        "bg-semantic-accent-subtle relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full",
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      {src ? (
        <AvatarPrimitive.Image
          src={src}
          alt=""
          className="size-full object-cover"
        />
      ) : null}
      <AvatarPrimitive.Fallback
        aria-hidden
        className="text-semantic-accent-moderate font-typography-font-weight-bold flex size-full items-center justify-center leading-[1.2] select-none"
      >
        {showInitial ? (
          <span className={initialClasses[size]}>{initial}</span>
        ) : (
          <IconOutlineUser01 aria-hidden className={iconClasses[size]} />
        )}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}

export { Avatar };
export type { AvatarFallback, AvatarProps, AvatarSize };
