"use client";

import type { ComponentProps } from "react";
import { useId } from "react";

import { cn } from "../utils/cn";

interface TextAreaProps extends ComponentProps<"textarea"> {
  // No Figma design yet.
  label?: string;
  // No Figma design yet.
  helperText?: string;
  // No Figma design yet.
  /** Shown below the field; also sets the invalid look. */
  errorMessage?: string;
  isInvalid?: boolean;
}

function TextArea({
  label,
  helperText,
  errorMessage,
  isInvalid: isInvalidProp = false,
  id: idProp,
  disabled = false,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextAreaProps) {
  const generatedId = useId();

  const id = idProp ?? generatedId;
  const messageId = `${id}-message`;
  const isInvalid =
    !disabled &&
    (isInvalidProp ||
      Boolean(errorMessage) ||
      ariaInvalid === true ||
      ariaInvalid === "true");
  const message = isInvalid ? (errorMessage ?? helperText) : helperText;

  return (
    <div
      data-slot="text-area"
      className={cn("gap-space-2 flex w-full flex-col font-sans", className)}
    >
      {label ? (
        <label
          htmlFor={id}
          className={cn(
            "text-typography-font-size-sm leading-[21px]",
            disabled ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
          )}
        >
          {label}
        </label>
      ) : null}
      <textarea
        {...props}
        id={id}
        disabled={disabled}
        aria-invalid={isInvalid || undefined}
        aria-describedby={
          cn(ariaDescribedBy, message ? messageId : undefined) || undefined
        }
        className={cn(
          // The inset ring draws the border inside the box, so the 16 inset never shifts.
          "rounded-corner-radius-md p-space-4 text-typography-font-size-md placeholder:text-semantic-fg-subtle min-h-[104px] w-full resize-y leading-[24px] inset-ring transition-[box-shadow,background-color] outline-none disabled:cursor-not-allowed disabled:resize-none",
          disabled
            ? "inset-ring-semantic-border-disabled bg-semantic-bg-disabled text-semantic-fg-disabled"
            : isInvalid
              ? "inset-ring-semantic-border-error bg-semantic-bg-error text-semantic-fg-base"
              : "inset-ring-semantic-border-subtle bg-semantic-bg-canvas text-semantic-fg-base hover:inset-ring-semantic-border-muted focus:inset-ring-semantic-accent-moderate focus:ring-4 focus:inset-ring-2 focus:ring-[rgba(114,87,255,0.3)]",
        )}
      />
      {message ? (
        <p
          id={messageId}
          className={cn(
            "text-typography-font-size-xs leading-[18px]",
            disabled
              ? "text-semantic-fg-disabled"
              : isInvalid
                ? "text-semantic-fg-error"
                : "text-semantic-fg-muted",
          )}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}

export { TextArea };
export type { TextAreaProps };
