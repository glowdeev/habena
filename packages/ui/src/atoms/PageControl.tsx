"use client";

import type { ComponentProps } from "react";

import { cn } from "../utils/cn";

type PageControlType = "dot" | "bar";

interface PageControlProps extends Omit<
  ComponentProps<"div">,
  "children" | "onChange"
> {
  count: number;
  /** Zero-based current page. */
  index: number;
  /** Makes each indicator a button that selects its page. */
  onIndexChange?: (index: number) => void;
  /** Page Control - Dot / Bar for Background. */
  type?: PageControlType;
  /** Builds each indicator's accessible name. Localize it. */
  getPageLabel?: (page: number, count: number) => string;
}

function defaultPageLabel(page: number, count: number) {
  return `Page ${page} of ${count}`;
}

// The "for Background" sets: white indicators over a photo, selection by opacity and aria state.
function PageControl({
  count,
  index,
  onIndexChange,
  type = "dot",
  getPageLabel = defaultPageLabel,
  className,
  "aria-label": ariaLabel,
  ...props
}: PageControlProps) {
  const pageCount = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const current = Number.isFinite(index)
    ? Math.max(0, Math.min(pageCount - 1, Math.floor(index)))
    : 0;
  const interactive = onIndexChange !== undefined;
  const shape =
    type === "bar"
      ? "w-space-8 h-space-2 rounded-full"
      : "size-space-2 rounded-full";

  if (pageCount === 0) return null;

  if (!interactive) {
    return (
      <div
        data-slot="page-control"
        role="img"
        aria-label={`${ariaLabel ? `${ariaLabel}, ` : ""}${getPageLabel(current + 1, pageCount)}`}
        className={cn("flex items-center justify-center", className)}
        {...props}
      >
        {Array.from({ length: pageCount }, (_, page) => (
          <span key={page} className="px-space-1 flex items-center">
            <span
              className={cn(
                "bg-semantic-accent-on-accent",
                shape,
                page === current ? "opacity-100" : "opacity-30",
              )}
            />
          </span>
        ))}
      </div>
    );
  }

  return (
    <div
      data-slot="page-control"
      role="group"
      aria-label={ariaLabel}
      className={cn("flex items-center justify-center", className)}
      {...props}
    >
      {Array.from({ length: pageCount }, (_, page) => {
        const selected = page === current;
        return (
          <button
            key={page}
            type="button"
            aria-label={getPageLabel(page + 1, pageCount)}
            aria-current={selected ? "true" : undefined}
            onClick={() => {
              if (!selected) onIndexChange(page);
            }}
            className="group flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center outline-none"
          >
            <span
              className={cn(
                // The focus ring colour (#7257ff at 30%) has no token.
                "bg-semantic-accent-on-accent transition-opacity group-focus-visible:shadow-[0_0_0_4px_rgba(114,87,255,0.3)]",
                shape,
                selected
                  ? "opacity-100 group-hover:opacity-30"
                  : "opacity-30 group-hover:opacity-100",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

export { PageControl };
export type { PageControlProps, PageControlType };
