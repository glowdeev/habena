"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId } from "react";
import { RadioGroup as RadioGroupPrimitive } from "radix-ui";

import { cn } from "../utils/cn";

interface RadioGroupProps extends ComponentProps<
  typeof RadioGroupPrimitive.Root
> {
  /** Shows every option in the error look and sets aria-invalid on the group. */
  isInvalid?: boolean;
}

interface RadioButtonProps extends ComponentProps<
  typeof RadioGroupPrimitive.Item
> {
  // No Figma design yet.
  /** Visible label after the circle; without it, pass aria-label. */
  label?: ReactNode;
}

function RadioGroup({
  isInvalid = false,
  className,
  ...props
}: RadioGroupProps) {
  return (
    <RadioGroupPrimitive.Root
      {...props}
      aria-invalid={(isInvalid && !props.disabled) || undefined}
      data-slot="radio-group"
      className={cn("group/radio-group gap-space-3 flex flex-col", className)}
    />
  );
}

function RadioButton({
  label,
  id: idProp,
  className,
  ...props
}: RadioButtonProps) {
  const generatedId = useId();

  const id = idProp ?? generatedId;

  const circle = (
    <RadioGroupPrimitive.Item
      {...props}
      id={id}
      data-slot="radio-button"
      className={cn(
        "peer size-size-xs rounded-corner-radius-full flex shrink-0 cursor-pointer items-center justify-center inset-ring transition-[background-color,box-shadow] outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)]",
        "inset-ring-semantic-border-muted hover:inset-ring-semantic-accent-moderate focus-visible:inset-ring-semantic-accent-moderate active:bg-semantic-accent-moderate focus-visible:inset-ring-2",
        "data-[state=checked]:bg-semantic-accent-moderate data-[state=checked]:inset-ring-semantic-accent-moderate data-[state=checked]:hover:bg-semantic-accent-bold data-[state=checked]:hover:inset-ring-semantic-accent-bold data-[state=checked]:active:bg-semantic-accent-strong data-[state=checked]:active:inset-ring-semantic-accent-strong data-[state=checked]:inset-ring-1",
        "group-aria-invalid/radio-group:inset-ring-semantic-bg-error-contrast group-aria-invalid/radio-group:data-[state=checked]:bg-semantic-bg-error-contrast group-aria-invalid/radio-group:hover:inset-ring-semantic-bg-error-contrast group-aria-invalid/radio-group:inset-ring-1 group-aria-invalid/radio-group:active:bg-transparent",
        "disabled:bg-semantic-bg-disabled disabled:inset-ring-semantic-border-disabled data-[state=checked]:disabled:bg-semantic-bg-disabled disabled:cursor-not-allowed",
        !label && className,
      )}
    >
      <RadioGroupPrimitive.Indicator className="size-space-2 rounded-corner-radius-full bg-semantic-accent-on-accent in-data-disabled:bg-semantic-fg-disabled" />
    </RadioGroupPrimitive.Item>
  );

  if (!label) return circle;

  return (
    <div className={cn("gap-space-3 flex items-center font-sans", className)}>
      {circle}
      <label
        htmlFor={id}
        // A disabled RadioGroup disables its items without setting their prop.
        className="text-typography-font-size-md text-semantic-fg-base peer-data-disabled:text-semantic-fg-disabled cursor-pointer leading-[24px] peer-data-disabled:cursor-not-allowed"
      >
        {label}
      </label>
    </div>
  );
}

export { RadioButton, RadioGroup };
export type { RadioButtonProps, RadioGroupProps };
