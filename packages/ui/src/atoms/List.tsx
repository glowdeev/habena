import type { ComponentProps, ReactNode } from "react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

/** Figma sets: List - Has Padding, List - Card. */
type ListVariant = "hasPadding" | "card";

interface ListProps extends Omit<ComponentProps<"div">, "children"> {
  variant?: ListVariant;
  label: ReactNode;
  caption?: ReactNode;
  /** Decorative leading slot: a 24px icon, an Avatar or an image. */
  leading?: ReactNode;
  /** Trailing slot: text, a chevron, a Toggle or a Badge. */
  trailing?: ReactNode;
  /** No Figma design yet. A 1px line under the row. */
  hasDivider?: boolean;
  /** Renders the child element (a link or button) as the row; leave the child empty. */
  asChild?: boolean;
  /** The empty element for asChild, for example <a href="/settings" />. */
  children?: ReactNode;
}

function List({
  variant = "hasPadding",
  label,
  caption,
  leading,
  trailing,
  hasDivider = false,
  asChild = false,
  className,
  children,
  ...props
}: ListProps) {
  const Comp = asChild ? SlotPrimitive.Slot : "div";
  const hasCaption =
    caption !== undefined && caption !== null && caption !== "";
  const textGap =
    variant === "card" || leading !== undefined ? "gap-space-2" : "gap-[10px]";

  return (
    <Comp
      data-slot="list"
      className={cn(
        "min-h-space-16 gap-space-4 py-space-3 px-space-4 flex w-full items-center text-left",
        variant === "card" &&
          "bg-semantic-bg-surface overflow-hidden rounded-md",
        hasDivider && "border-semantic-border-subtle border-b",
        asChild &&
          "hover:bg-semantic-bg-interactive-primary active:bg-semantic-bg-interactive-primary focus-visible:ring-semantic-accent-moderate cursor-pointer transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset",
        className,
      )}
      {...props}
    >
      <SlotPrimitive.Slottable>
        {asChild ? children : null}
      </SlotPrimitive.Slottable>
      {leading !== undefined ? (
        <span
          aria-hidden
          className="text-semantic-fg-base [&_svg]:size-size-xs flex shrink-0 items-center"
        >
          {leading}
        </span>
      ) : null}
      <span className={cn("flex min-w-0 flex-1 flex-col", textGap)}>
        <span className="text-semantic-fg-base font-typography-font-weight-regular text-base leading-none">
          {label}
        </span>
        {hasCaption ? (
          <span className="text-semantic-fg-muted font-typography-font-weight-regular text-sm leading-none">
            {caption}
          </span>
        ) : null}
      </span>
      {trailing !== undefined ? (
        <span className="text-semantic-fg-subtle [&_svg]:size-size-xs flex shrink-0 items-center text-sm">
          {trailing}
        </span>
      ) : null}
    </Comp>
  );
}

export { List };
export type { ListProps, ListVariant };
