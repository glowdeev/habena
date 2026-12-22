"use client";

import { useId } from "react";
import { Select as SelectPrimitive } from "radix-ui";

import { IconOutlineChevronDown } from "../icons/outline/arrows/IconOutlineChevronDown";
import { IconOutlineCheck } from "../icons/outline/general/IconOutlineCheck";
import { cn } from "../utils/cn";

type DropdownVariant = "standard" | "floating";

interface DropdownOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface DropdownProps {
  options: readonly DropdownOption[];
  /** Selected option value; null or "" shows the placeholder. */
  value?: string | null;
  onValueChange: (value: string) => void;
  /** Kit axis: "Dropdown - Standard" or "Dropdown - Floating Label". */
  variant?: DropdownVariant;
  /** Standard: label above the field (No Figma design yet). Floating: the label above the selected value. */
  label?: string;
  placeholder?: string;
  // No Figma design yet.
  /** Shown below the field; also sets the invalid look. */
  errorMessage?: string;
  isInvalid?: boolean;
  disabled?: boolean;
  required?: boolean;
  /** Form field name for native form submission. */
  name?: string;
  id?: string;
  // No Figma design yet.
  emptyLabel?: string;
  className?: string;
  onOpenChange?: (open: boolean) => void;
  onBlur?: () => void;
}

function Dropdown({
  options,
  value = null,
  onValueChange,
  variant = "standard",
  label,
  placeholder = "Select an option",
  errorMessage,
  isInvalid: isInvalidProp = false,
  disabled = false,
  required,
  name,
  id: idProp,
  emptyLabel = "No options available",
  className,
  onOpenChange,
  onBlur,
}: DropdownProps) {
  const generatedId = useId();

  const id = idProp ?? generatedId;
  const messageId = `${id}-message`;
  const floating = variant === "floating";
  const selected = options.find((option) => option.value === value);
  const isInvalid = !disabled && (isInvalidProp || Boolean(errorMessage));

  // Radix reports "" when a value arrives before its option is registered; "" is never an option.
  function handleValueChange(next: string) {
    if (next !== "") onValueChange(next);
  }

  return (
    <div
      data-slot="dropdown"
      className={cn("gap-space-2 flex w-full flex-col font-sans", className)}
    >
      {label && !floating ? (
        <label
          htmlFor={id}
          className={cn(
            "text-typography-font-size-sm leading-[20px]",
            disabled ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
          )}
        >
          {label}
        </label>
      ) : null}
      <SelectPrimitive.Root
        value={value ?? ""}
        onValueChange={handleValueChange}
        onOpenChange={onOpenChange}
        disabled={disabled}
        required={required}
        name={name}
      >
        <SelectPrimitive.Trigger
          id={id}
          aria-label={floating ? (label ?? placeholder) : undefined}
          aria-invalid={isInvalid || undefined}
          aria-describedby={errorMessage && !disabled ? messageId : undefined}
          onBlur={onBlur}
          className={cn(
            "h-size-lg rounded-corner-radius-md pl-space-4 pr-space-3 flex w-full cursor-pointer items-center gap-[14px] text-left inset-ring transition-[box-shadow,background-color] outline-none disabled:cursor-not-allowed",
            disabled
              ? "inset-ring-semantic-border-disabled bg-semantic-bg-disabled"
              : isInvalid
                ? "inset-ring-semantic-border-error bg-semantic-bg-error inset-ring-2"
                : "inset-ring-semantic-border-subtle hover:inset-ring-semantic-border-muted focus-visible:inset-ring-semantic-accent-moderate data-[state=open]:inset-ring-semantic-accent-moderate focus-visible:bg-semantic-bg-canvas data-[state=open]:bg-semantic-bg-canvas bg-transparent focus-visible:ring-4 focus-visible:inset-ring-2 focus-visible:ring-[rgba(114,87,255,0.3)] data-[state=open]:ring-4 data-[state=open]:inset-ring-2 data-[state=open]:ring-[rgba(114,87,255,0.3)]",
          )}
        >
          <span className="gap-space-1 flex min-w-0 flex-1 flex-col">
            {floating && selected ? (
              <span
                className={cn(
                  "text-typography-font-size-xs truncate leading-none",
                  disabled
                    ? "text-semantic-fg-disabled"
                    : "text-semantic-fg-muted",
                )}
              >
                {label ?? "Your selection"}
              </span>
            ) : null}
            <span
              className={cn(
                "text-typography-font-size-md flex min-w-0 items-center leading-none",
                disabled
                  ? "text-semantic-fg-disabled"
                  : "text-semantic-fg-base",
              )}
            >
              <SelectPrimitive.Value placeholder={placeholder} />
            </span>
          </span>
          <SelectPrimitive.Icon asChild>
            <IconOutlineChevronDown
              aria-hidden
              className={cn(
                "size-size-xs shrink-0",
                disabled
                  ? "text-semantic-fg-disabled"
                  : floating
                    ? "text-semantic-fg-muted"
                    : "text-semantic-fg-subtle",
              )}
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className="bg-semantic-bg-surface rounded-corner-radius-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 inset-ring-semantic-border-subtle z-50 max-h-(--radix-select-content-available-height) w-(--radix-select-trigger-width) overflow-hidden font-sans shadow-lg inset-ring"
          >
            <SelectPrimitive.Viewport className="py-space-1">
              {options.length === 0 ? (
                <p className="px-space-4 py-space-3 text-semantic-fg-muted text-typography-font-size-md">
                  {emptyLabel}
                </p>
              ) : (
                options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className="px-space-4 py-space-3 text-typography-font-size-md text-semantic-fg-base data-highlighted:bg-semantic-bg-subtle data-[state=checked]:font-typography-font-weight-bold data-disabled:text-semantic-fg-disabled gap-space-2 flex min-h-12 cursor-pointer items-center leading-[24px] outline-none select-none data-disabled:cursor-not-allowed"
                  >
                    <SelectPrimitive.ItemText>
                      <span className="inline-flex min-w-0 items-center">
                        <span className="truncate">{option.label}</span>
                      </span>
                    </SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator className="ml-auto">
                      <IconOutlineCheck
                        aria-hidden
                        className="text-semantic-accent-moderate size-5"
                      />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))
              )}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
      {errorMessage && !disabled ? (
        <p
          id={messageId}
          className="text-typography-font-size-xs text-semantic-fg-error leading-[18px]"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export { Dropdown };
export type { DropdownOption, DropdownProps, DropdownVariant };
