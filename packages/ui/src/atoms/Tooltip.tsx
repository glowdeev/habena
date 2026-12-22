"use client";

import type { ComponentProps } from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

type TooltipVariant = "subtle" | "contrast" | "accent";

interface TooltipProps extends ComponentProps<typeof TooltipPrimitive.Root> {
  /** Hover delay in milliseconds before the tooltip opens. */
  delayDuration?: number;
}

type TooltipTriggerProps = ComponentProps<typeof TooltipPrimitive.Trigger>;

interface TooltipContentProps extends ComponentProps<
  typeof TooltipPrimitive.Content
> {
  /** Selects the Figma set: Tooltip - Subtle, Contrast or Accent. */
  variant?: TooltipVariant;
}

const bubbleClasses: Record<TooltipVariant, string> = {
  subtle: "bg-semantic-bg-subtle text-semantic-fg-base",
  contrast: "bg-semantic-bg-contrast text-semantic-fg-on-contrast",
  accent: "bg-semantic-accent-moderate text-semantic-accent-on-accent",
};
const arrowClasses: Record<TooltipVariant, string> = {
  subtle: "fill-semantic-bg-subtle",
  contrast: "fill-semantic-bg-contrast",
  accent: "fill-semantic-accent-moderate",
};

// Each tooltip carries its own provider, so the app layout needs no extra wrapper.
function Tooltip({ delayDuration = 300, ...props }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root data-slot="tooltip" {...props} />
    </TooltipPrimitive.Provider>
  );
}

function TooltipTrigger(props: TooltipTriggerProps) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

function TooltipContent({
  className,
  variant = "contrast",
  side = "top",
  sideOffset = 4,
  children,
  ...props
}: TooltipContentProps) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        side={side}
        sideOffset={sideOffset}
        className={cn(
          // The tooltip shadow has no token.
          "px-space-3 py-space-2 font-typography-font-weight-regular animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 z-50 max-w-[200px] origin-(--radix-tooltip-content-transform-origin) rounded-sm text-sm leading-normal shadow-[0_1px_8px_rgba(20,20,20,0.08),0_0_1px_rgba(20,20,20,0.12)]",
          bubbleClasses[variant],
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow
          width={12}
          height={6}
          className={arrowClasses[variant]}
        />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipContent, TooltipTrigger };
export type {
  TooltipContentProps,
  TooltipProps,
  TooltipTriggerProps,
  TooltipVariant,
};
