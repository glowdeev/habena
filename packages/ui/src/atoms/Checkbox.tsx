"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";

import { IconOutlineCheck } from "../icons/outline/general/IconOutlineCheck";
import { IconOutlineMinus } from "../icons/outline/general/IconOutlineMinus";
import { cn } from "../utils/cn";

interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  // No Figma design yet.
  /** Visible label after the box; without it, pass aria-label. */
  label?: ReactNode;
  isInvalid?: boolean;
}

function Checkbox({
  label,
  isInvalid: isInvalidProp = false,
  id: idProp,
  disabled = false,
  className,
  "aria-invalid": ariaInvalid,
  ...props
}: CheckboxProps) {
  const generatedId = useId();

  const id = idProp ?? generatedId;
  const isInvalid =
    !disabled &&
    (isInvalidProp || ariaInvalid === true || ariaInvalid === "true");

  const box = (
    <CheckboxPrimitive.Root
      {...props}
      id={id}
      disabled={disabled}
      aria-invalid={isInvalid || undefined}
      data-slot="checkbox"
      className={cn(
        "group/checkbox size-size-xs rounded-corner-radius-sm flex shrink-0 cursor-pointer items-center justify-center inset-ring transition-[background-color,box-shadow] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)] disabled:cursor-not-allowed",
        disabled
          ? "bg-semantic-bg-disabled inset-ring-semantic-border-disabled text-semantic-fg-disabled"
          : isInvalid
            ? "inset-ring-semantic-fg-error data-[state=checked]:bg-semantic-bg-error-contrast data-[state=indeterminate]:bg-semantic-bg-error-contrast text-semantic-fg-on-contrast data-[state=checked]:inset-ring-0 data-[state=indeterminate]:inset-ring-0"
            : "inset-ring-semantic-border-subtle hover:inset-ring-semantic-accent-moderate focus-visible:bg-semantic-bg-canvas focus-visible:inset-ring-semantic-accent-moderate active:bg-semantic-accent-moderate data-[state=checked]:bg-semantic-accent-moderate data-[state=indeterminate]:bg-semantic-accent-moderate data-[state=checked]:inset-ring-semantic-accent-moderate data-[state=indeterminate]:inset-ring-semantic-accent-moderate data-[state=checked]:hover:bg-semantic-accent-bold data-[state=indeterminate]:hover:bg-semantic-accent-bold data-[state=checked]:active:bg-semantic-accent-strong data-[state=indeterminate]:active:bg-semantic-accent-strong text-semantic-accent-on-accent focus-visible:inset-ring-2",
        !label && className,
      )}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        <IconOutlineCheck
          aria-hidden
          className="size-[15px] group-data-[state=indeterminate]/checkbox:hidden"
        />
        <IconOutlineMinus
          aria-hidden
          className="hidden size-[15px] group-data-[state=indeterminate]/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label) return box;

  return (
    <div className={cn("gap-space-3 flex items-center font-sans", className)}>
      {box}
      <label
        htmlFor={id}
        className={cn(
          "text-typography-font-size-md leading-[24px]",
          disabled
            ? "text-semantic-fg-disabled cursor-not-allowed"
            : "text-semantic-fg-base cursor-pointer",
        )}
      >
        {label}
      </label>
    </div>
  );
}

export { Checkbox };
export type { CheckboxProps };
