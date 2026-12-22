"use client";

import type { ComponentProps } from "react";
import { Popover as PopoverPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

type PopoverProps = ComponentProps<typeof PopoverPrimitive.Root>;
type PopoverTriggerProps = ComponentProps<typeof PopoverPrimitive.Trigger>;
type PopoverAnchorProps = ComponentProps<typeof PopoverPrimitive.Anchor>;
type PopoverCloseProps = ComponentProps<typeof PopoverPrimitive.Close>;
type PopoverContentProps = ComponentProps<typeof PopoverPrimitive.Content>;
type PopoverTitleProps = ComponentProps<"p">;

function Popover(props: PopoverProps) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTrigger(props: PopoverTriggerProps) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

function PopoverAnchor(props: PopoverAnchorProps) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

function PopoverClose(props: PopoverCloseProps) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

function PopoverContent({
  className,
  align = "end",
  sideOffset = 8,
  onInteractOutside,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          // The elevation/medium shadow has no token.
          "bg-semantic-bg-surface border-semantic-border-subtle border-stroke p-space-4 gap-space-3 text-semantic-fg-base data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 flex w-[400px] max-w-[calc(100vw-2rem)] origin-(--radix-popover-content-transform-origin) flex-col rounded-lg shadow-[0_0_1px_0_rgba(20,20,20,0.12),0_4px_12px_2px_rgba(20,20,20,0.08)] outline-none",
          className,
        )}
        {...props}
        // Clicking a toast must not close the popover.
        onInteractOutside={(event) => {
          onInteractOutside?.(event);
          const target = event.target;
          if (
            target instanceof Element &&
            target.closest("[data-sonner-toaster]")
          )
            event.preventDefault();
        }}
      />
    </PopoverPrimitive.Portal>
  );
}

function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return (
    <p
      data-slot="popover-title"
      className={cn(
        "text-semantic-fg-base font-typography-font-weight-bold text-base leading-[1.2]",
        className,
      )}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
};
export type {
  PopoverAnchorProps,
  PopoverCloseProps,
  PopoverContentProps,
  PopoverProps,
  PopoverTitleProps,
  PopoverTriggerProps,
};
