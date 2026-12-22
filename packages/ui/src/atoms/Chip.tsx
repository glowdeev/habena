"use client";

import type { ComponentProps, ComponentType, SVGProps } from "react";

import { IconOutlineCancel } from "../icons/outline/general/IconOutlineCancel";
import { IconOutlinePlus } from "../icons/outline/general/IconOutlinePlus";
import { cn } from "../utils/cn";

type ChipIconPosition = "none" | "leading" | "trailing";

interface ChipProps extends Omit<
  ComponentProps<"button">,
  "children" | "onChange"
> {
  label: string;
  isSelected?: boolean;
  /** Receives the next value; the owner updates isSelected. */
  onSelectedChange?: (isSelected: boolean) => void;
  /** With avatarSrc only none and trailing apply; the avatar takes the leading position. */
  iconPosition?: ChipIconPosition;
  /** Replaces the design glyph (plus, or cancel when selected). */
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
  /** Chips - Filled with Avatar: a decorative 24px image before the label. */
  avatarSrc?: string;
  isInvalid?: boolean;
  isSkeleton?: boolean;
}

function Chip({
  label,
  isSelected = false,
  onSelectedChange,
  iconPosition = "none",
  icon,
  avatarSrc,
  isInvalid = false,
  isSkeleton = false,
  disabled = false,
  className,
  onClick,
  type = "button",
  ...props
}: ChipProps) {
  const hasAvatar = avatarSrc !== undefined;
  const position =
    hasAvatar && iconPosition === "leading" ? "none" : iconPosition;
  const Glyph = icon ?? (isSelected ? IconOutlineCancel : IconOutlinePlus);
  const toneClass = disabled
    ? "bg-semantic-bg-disabled text-semantic-fg-disabled"
    : isInvalid
      ? cn(
          "bg-semantic-bg-error",
          hasAvatar
            ? "text-semantic-bg-error-contrast"
            : "text-semantic-fg-error",
        )
      : isSelected
        ? "bg-semantic-accent-moderate text-semantic-accent-on-accent hover:bg-semantic-accent-bold active:bg-semantic-accent-strong"
        : "bg-semantic-accent-subtle text-semantic-accent-bold hover:bg-semantic-accent-muted active:bg-semantic-accent-dim";
  const layoutClass = hasAvatar
    ? cn(
        "py-space-1 pl-space-1",
        position === "trailing" ? "pr-space-2" : "pr-space-3",
      )
    : cn(
        "py-space-2",
        position === "leading"
          ? "pl-space-3 pr-space-4"
          : position === "trailing"
            ? "pl-space-4 pr-space-3"
            : "px-space-4",
      );
  const glyph = (
    <Glyph aria-hidden className="size-size-2xs shrink-0 text-current" />
  );

  if (isSkeleton) {
    return (
      <span
        aria-hidden
        data-slot="chip"
        className={cn(
          "bg-semantic-bg-muted h-size-sm w-size-2xl inline-block shrink-0 rounded-full",
          className,
        )}
      />
    );
  }

  return (
    <button
      data-slot="chip"
      type={type}
      aria-pressed={isSelected}
      aria-invalid={isInvalid || undefined}
      disabled={disabled}
      onClick={(event) => {
        onSelectedChange?.(!isSelected);
        onClick?.(event);
      }}
      className={cn(
        // The focus ring colour (#7257ff at 30%) is a Figma effect style with no token.
        "gap-space-2 font-typography-font-weight-bold inline-flex max-w-full shrink-0 cursor-pointer items-center rounded-full text-base leading-none transition-colors outline-none focus-visible:shadow-[0_0_0_4px_rgba(114,87,255,0.3)] disabled:cursor-not-allowed",
        layoutClass,
        toneClass,
        className,
      )}
      {...props}
    >
      {hasAvatar ? (
        <img
          src={avatarSrc}
          alt=""
          className="size-size-xs shrink-0 rounded-full object-cover"
        />
      ) : null}
      {position === "leading" ? glyph : null}
      {/* With leading-none, truncate would clip descenders; the padding widens the clip box only. */}
      <span className="py-space-1 -my-space-1 truncate">{label}</span>
      {position === "trailing" ? glyph : null}
    </button>
  );
}

export { Chip };
export type { ChipIconPosition, ChipProps };
