import type { ComponentProps } from "react";
import { Slot as SlotPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

type BreadcrumbProps = ComponentProps<"nav">;
type BreadcrumbListProps = ComponentProps<"ol">;
type BreadcrumbItemProps = ComponentProps<"li">;

interface BreadcrumbLinkProps extends ComponentProps<"a"> {
  /** Renders the child element (for example a Next.js Link) with the link styles. */
  asChild?: boolean;
}

type BreadcrumbPageProps = ComponentProps<"span">;
type BreadcrumbSeparatorProps = ComponentProps<"li">;

function Breadcrumb({
  "aria-label": ariaLabel = "Breadcrumb",
  ...props
}: BreadcrumbProps) {
  return <nav data-slot="breadcrumb" aria-label={ariaLabel} {...props} />;
}

function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "gap-space-2 flex min-w-0 flex-wrap items-center text-sm leading-none",
        className,
      )}
      {...props}
    />
  );
}

function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex min-w-0 items-center", className)}
      {...props}
    />
  );
}

// An icon placed before the label renders at 24px (Breadcrumb - Has Icon).
function BreadcrumbLink({
  asChild = false,
  className,
  ...props
}: BreadcrumbLinkProps) {
  const Comp = asChild ? SlotPrimitive.Slot : "a";
  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn(
        "text-semantic-fg-base hover:text-semantic-accent-moderate focus-visible:ring-semantic-accent-moderate gap-space-1 [&_svg]:size-size-xs inline-flex min-w-0 items-center truncate rounded-sm transition-colors outline-none focus-visible:ring-2 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps) {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-current="page"
      className={cn(
        "text-semantic-fg-subtle gap-space-1 [&_svg]:size-size-xs inline-flex min-w-0 items-center truncate [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function BreadcrumbSeparator({
  className,
  children,
  ...props
}: BreadcrumbSeparatorProps) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden
      className={cn("text-semantic-border-muted", className)}
      {...props}
    >
      {children ?? "/"}
    </li>
  );
}

export {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
};
export type {
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
};
