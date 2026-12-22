"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { Switch as SwitchPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

type ToggleSize = "medium" | "large";

interface ToggleProps extends ComponentProps<typeof SwitchPrimitive.Root> {
  /** large is "Toggle - Large" (56 x 32); medium is "Toggle - Medium" (40 x 24). */
  size?: ToggleSize;
  // No Figma design yet.
  /** Visible label after the track; without it, pass aria-label. */
  label?: ReactNode;
}

const sizeClasses: Record<ToggleSize, { track: string; thumb: string }> = {
  medium: {
    track: "w-size-md h-size-xs",
    thumb: "size-5 data-[state=checked]:translate-x-4",
  },
  large: {
    track: "w-space-14 h-size-sm",
    thumb: "size-7 data-[state=checked]:translate-x-6",
  },
};

function Toggle({
  size = "large",
  label,
  id: idProp,
  className,
  ...props
}: ToggleProps) {
  const generatedId = useId();

  const id = idProp ?? generatedId;

  const track = (
    <SwitchPrimitive.Root
      {...props}
      id={id}
      data-slot="toggle"
      className={cn(
        "rounded-corner-radius-full inline-flex shrink-0 cursor-pointer items-center p-[2px] transition-[background-color,box-shadow] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)]",
        "bg-semantic-bg-interactive-primary hover:bg-semantic-bg-interactive-secondary active:bg-semantic-bg-interactive-tertiary",
        "data-[state=checked]:bg-semantic-accent-moderate data-[state=checked]:hover:bg-semantic-accent-bold data-[state=checked]:active:bg-semantic-accent-strong",
        "disabled:bg-semantic-bg-disabled data-[state=checked]:disabled:bg-semantic-bg-disabled disabled:cursor-not-allowed",
        sizeClasses[size].track,
        !label && className,
      )}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          "rounded-corner-radius-full bg-semantic-accent-on-accent in-data-disabled:bg-semantic-fg-disabled block transition-transform",
          sizeClasses[size].thumb,
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!label) return track;

  return (
    <div className={cn("gap-space-3 flex items-center font-sans", className)}>
      {track}
      <label
        htmlFor={id}
        className={cn(
          "text-typography-font-size-md leading-[24px]",
          props.disabled
            ? "text-semantic-fg-disabled cursor-not-allowed"
            : "text-semantic-fg-base cursor-pointer",
        )}
      >
        {label}
      </label>
    </div>
  );
}

export { Toggle };
export type { ToggleProps, ToggleSize };
