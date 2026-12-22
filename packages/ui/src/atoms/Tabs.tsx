"use client";

import type { ComponentProps } from "react";
import { Tabs as TabsPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

type TabsProps = ComponentProps<typeof TabsPrimitive.Root>;
type TabsListProps = ComponentProps<typeof TabsPrimitive.List>;
type TabsTriggerProps = ComponentProps<typeof TabsPrimitive.Trigger>;
type TabsContentProps = ComponentProps<typeof TabsPrimitive.Content>;

function Tabs({ className, ...props }: TabsProps) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col", className)}
      {...props}
    />
  );
}

function TabsList({ className, ...props }: TabsListProps) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn("flex w-full items-stretch", className)}
      {...props}
    />
  );
}

// The indicator is a pseudo-element, so a link passed through asChild keeps it.
function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "h-size-lg pt-space-4 text-semantic-fg-subtle font-typography-font-weight-bold hover:text-semantic-fg-base data-[state=active]:text-semantic-accent-moderate after:bg-semantic-border-subtle data-[state=active]:after:bg-semantic-accent-moderate focus-visible:ring-semantic-accent-moderate relative inline-flex min-w-0 flex-1 cursor-pointer items-start justify-center truncate text-center text-base leading-none whitespace-nowrap outline-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:rounded-[2px] focus-visible:ring-2 focus-visible:ring-inset disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

// An inset ring paints under a panel child with a background; an outline outside the panel stays visible.
function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "focus-visible:outline-semantic-accent-moderate outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
export type { TabsContentProps, TabsListProps, TabsProps, TabsTriggerProps };
