"use client";

import type { ComponentProps } from "react";
import { Tabs as TabsPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

interface SegmentOption {
  value: string;
  label: string;
  /** Accessible name when the visible label is not enough. */
  "aria-label"?: string;
  disabled?: boolean;
}

interface SegmentedControlProps extends Omit<
  ComponentProps<typeof TabsPrimitive.Root>,
  "children" | "orientation" | "value" | "defaultValue" | "onValueChange"
> {
  options: readonly SegmentOption[];
  value: string;
  onValueChange?: (value: string) => void;
  /** Accessible name of the tab list. */
  "aria-label"?: string;
}

// The spec's web roles are tablist and tab (aria-pressed is ruled out), so this uses Radix Tabs without panels.
function SegmentedControl({
  options,
  value,
  onValueChange,
  className,
  "aria-label": ariaLabel,
  ...props
}: SegmentedControlProps) {
  if (options.length === 0) return null;

  return (
    <TabsPrimitive.Root
      data-slot="segmented-control"
      value={value}
      onValueChange={onValueChange}
      {...props}
    >
      <TabsPrimitive.List
        aria-label={ariaLabel}
        className={cn(
          "bg-semantic-bg-subtle h-size-sm flex w-full items-stretch rounded-full p-[2px]",
          className,
        )}
      >
        {options.map((option, index) => {
          const selected = option.value === value;
          const divider =
            index > 0 && !selected && options[index - 1]?.value !== value;
          return (
            <TabsPrimitive.Trigger
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              aria-label={option["aria-label"]}
              // There are no panels; drop the reference to one.
              aria-controls={undefined}
              className={cn(
                "px-space-2 text-semantic-fg-subtle font-typography-font-weight-bold hover:text-semantic-fg-base data-[state=active]:bg-semantic-bg-surface data-[state=active]:text-semantic-fg-link focus-visible:ring-semantic-accent-moderate relative flex min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full text-xs leading-none whitespace-nowrap transition-colors outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-[0_1px_8px_rgba(20,20,20,0.08),0_0_1px_rgba(20,20,20,0.12)]",
                divider &&
                  "before:bg-semantic-border-muted before:absolute before:top-1/2 before:left-0 before:h-[20px] before:w-[0.5px] before:-translate-y-1/2",
              )}
            >
              <span className="truncate">{option.label}</span>
            </TabsPrimitive.Trigger>
          );
        })}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  );
}

export { SegmentedControl };
export type { SegmentedControlProps, SegmentOption };
