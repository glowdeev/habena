"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";

import { IconOutlineCheck } from "../icons/outline/general/IconOutlineCheck";
import { cn } from "../utils/cn";

type CheckboxCardLeadingArtwork = "none" | "icon" | "image";

interface CheckboxCardProps extends Omit<
  ComponentProps<typeof CheckboxPrimitive.Root>,
  "checked" | "onCheckedChange" | "children" | "title"
> {
  title: string;
  description?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** icon: the artwork sits on a tinted tile. image: the artwork fills the tile (No Figma design yet). */
  leadingArtwork?: CheckboxCardLeadingArtwork;
  /** Decorative icon or image for the 57.6 px tile. */
  artwork?: ReactNode;
}

function CheckboxCard({
  title,
  description,
  checked = false,
  onCheckedChange,
  leadingArtwork = "none",
  artwork,
  disabled = false,
  className,
  ...props
}: CheckboxCardProps) {
  const id = useId();

  const titleId = `${id}-title`;
  const descriptionId = `${id}-description`;
  const textClass = checked ? "text-global-brand-70" : "text-global-grey-70";

  return (
    <CheckboxPrimitive.Root
      {...props}
      checked={checked}
      onCheckedChange={(next) => onCheckedChange?.(next === true)}
      disabled={disabled}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      data-slot="checkbox-card"
      className={cn(
        // The spec border sits inside the 16 px padding: 14 px (12 at the 4 px bottom) plus the border. Focus, hover and disabled looks have no Figma design yet.
        "gap-space-4 rounded-corner-radius-lg pb-space-3 flex w-full cursor-pointer items-center border-2 border-b-4 px-[14px] pt-[14px] text-left font-sans transition-[border-color,background-color,box-shadow] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)] disabled:cursor-not-allowed disabled:opacity-50",
        checked
          ? "border-global-brand-40 bg-global-brand-20"
          : "border-global-grey-30 bg-global-white hover:border-global-grey-40",
        "focus-visible:border-semantic-accent-moderate",
        className,
      )}
    >
      {leadingArtwork !== "none" && artwork ? (
        <span
          aria-hidden
          className={cn(
            "size-component-checkbox-card-image-size rounded-corner-radius-md flex shrink-0 items-center justify-center overflow-hidden",
            leadingArtwork === "icon"
              ? cn(
                  "[&>svg]:size-6",
                  checked
                    ? "bg-global-brand-30 text-semantic-accent-moderate"
                    : "bg-global-grey-20 text-semantic-fg-base",
                )
              : "[&>img]:size-full [&>img]:object-cover",
          )}
        >
          {artwork}
        </span>
      ) : null}
      <span className="gap-space-2 flex min-w-0 flex-1 flex-col">
        <span
          id={titleId}
          className={cn(
            "text-typography-font-size-lg font-typography-font-weight-bold leading-[18px]",
            textClass,
          )}
        >
          {title}
        </span>
        {description ? (
          <span
            id={descriptionId}
            className={cn(
              "text-typography-font-size-md leading-[24px]",
              textClass,
            )}
          >
            {description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden
        className={cn(
          "size-size-xs rounded-corner-radius-sm flex shrink-0 items-center justify-center inset-ring",
          checked
            ? "bg-semantic-accent-moderate inset-ring-semantic-accent-moderate text-semantic-accent-on-accent"
            : "inset-ring-semantic-border-subtle",
        )}
      >
        {checked ? <IconOutlineCheck className="size-[15px]" /> : null}
      </span>
    </CheckboxPrimitive.Root>
  );
}

export { CheckboxCard };
export type { CheckboxCardLeadingArtwork, CheckboxCardProps };
