"use client";

import type { ComponentProps, ReactNode } from "react";
import { useId, useState } from "react";

import { IconSolidEyeHide } from "../icons/solid/general/IconSolidEyeHide";
import { IconSolidEyeShow } from "../icons/solid/general/IconSolidEyeShow";
import { cn } from "../utils/cn";

type TextFieldVariant = "standard" | "floating";

interface TextFieldProps extends ComponentProps<"input"> {
  /** Kit axis: "Text Field - Standard" or "Text Field - Floating Label". */
  variant?: TextFieldVariant;
  /** Standard: label above the box. Floating: the label inside the box that rises on focus or value. */
  label?: string;
  // No Figma design yet.
  helperText?: string;
  // No Figma design yet.
  /** Shown below the field; also sets the invalid look. */
  errorMessage?: string;
  isInvalid?: boolean;
  /** Decorative 24 px icon before the text. */
  leadingIcon?: ReactNode;
  /** 24 px icon after the text; a button when `onTrailingIconClick` is set. */
  trailingIcon?: ReactNode;
  onTrailingIconClick?: () => void;
  /** Accessible name of the trailing button. */
  trailingIconLabel?: string;
}

function TextField({
  variant = "standard",
  label,
  helperText,
  errorMessage,
  isInvalid: isInvalidProp = false,
  leadingIcon,
  trailingIcon,
  onTrailingIconClick,
  trailingIconLabel,
  type = "text",
  id: idProp,
  disabled = false,
  placeholder,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);

  const id = idProp ?? generatedId;
  const messageId = `${id}-message`;
  const floating = variant === "floating" && Boolean(label);
  const isPassword = type === "password";
  // Disabled wins over invalid, so a disabled field is never announced as invalid.
  const isInvalid =
    !disabled &&
    (isInvalidProp ||
      Boolean(errorMessage) ||
      ariaInvalid === true ||
      ariaInvalid === "true");
  const message = isInvalid ? (errorMessage ?? helperText) : helperText;
  const hasTrailing = isPassword || trailingIcon !== undefined;
  const PasswordIcon = passwordVisible ? IconSolidEyeShow : IconSolidEyeHide;
  const trailingButtonLabel = isPassword
    ? `${passwordVisible ? "Hide" : "Show"} password`
    : trailingIconLabel;

  function handleTrailingClick() {
    if (isPassword) setPasswordVisible((visible) => !visible);
    else onTrailingIconClick?.();
  }

  return (
    <div
      data-slot="text-field"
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
      <div
        className={cn(
          "group/field h-size-lg rounded-corner-radius-md relative flex items-center inset-ring transition-[box-shadow,background-color]",
          leadingIcon ? "pl-space-3" : "pl-space-4",
          hasTrailing && !floating ? "pr-space-3" : "pr-space-4",
          disabled
            ? "inset-ring-semantic-border-disabled bg-semantic-bg-disabled"
            : isInvalid
              ? "inset-ring-semantic-border-error bg-semantic-bg-error inset-ring-2"
              : "inset-ring-semantic-border-subtle hover:inset-ring-semantic-border-muted focus-within:inset-ring-semantic-accent-moderate focus-within:bg-semantic-bg-canvas bg-transparent focus-within:ring-4 focus-within:inset-ring-2 focus-within:ring-[rgba(114,87,255,0.3)]",
        )}
      >
        {leadingIcon ? (
          <span
            aria-hidden
            className={cn(
              "mr-space-3 size-size-xs flex shrink-0 items-center justify-center [&>svg]:size-6",
              disabled
                ? "text-semantic-fg-disabled"
                : isInvalid
                  ? "text-semantic-fg-error"
                  : floating
                    ? "text-semantic-fg-muted"
                    : "text-semantic-fg-subtle",
            )}
          >
            {leadingIcon}
          </span>
        ) : null}
        <div className="relative h-full min-w-0 flex-1">
          {floating ? (
            <label
              htmlFor={id}
              className={cn(
                "text-typography-font-size-md pointer-events-none absolute top-1/2 left-0 max-w-full -translate-y-1/2 truncate leading-none transition-all",
                "group-focus-within/field:text-typography-font-size-xs group-has-[input:not(:placeholder-shown)]/field:text-typography-font-size-xs group-focus-within/field:top-[8px] group-focus-within/field:translate-y-0 group-has-[input:not(:placeholder-shown)]/field:top-[8px] group-has-[input:not(:placeholder-shown)]/field:translate-y-0",
                disabled
                  ? "text-semantic-fg-disabled"
                  : isInvalid
                    ? "text-semantic-fg-subtle group-focus-within/field:text-semantic-fg-error group-has-[input:not(:placeholder-shown)]/field:text-semantic-fg-error"
                    : "text-semantic-fg-subtle group-focus-within/field:text-semantic-fg-muted group-has-[input:not(:placeholder-shown)]/field:text-semantic-fg-muted",
              )}
            >
              {label}
            </label>
          ) : null}
          <input
            {...props}
            id={id}
            type={isPassword && passwordVisible ? "text" : type}
            disabled={disabled}
            // The floating label needs a placeholder to detect an empty field.
            placeholder={floating ? (placeholder ?? " ") : placeholder}
            aria-invalid={isInvalid || undefined}
            aria-describedby={
              cn(ariaDescribedBy, message ? messageId : undefined) || undefined
            }
            className={cn(
              "text-typography-font-size-md size-full min-w-0 bg-transparent p-0 leading-none outline-none disabled:cursor-not-allowed",
              disabled
                ? "text-semantic-fg-disabled placeholder:text-semantic-fg-disabled"
                : "text-semantic-fg-base placeholder:text-semantic-fg-subtle",
              floating &&
                "group-focus-within/field:pt-space-4 group-has-[input:not(:placeholder-shown)]/field:pt-space-4 group-focus-within/field:placeholder:text-semantic-fg-subtle placeholder:text-transparent",
            )}
          />
        </div>
        {hasTrailing ? (
          isPassword || onTrailingIconClick ? (
            <button
              type="button"
              aria-label={trailingButtonLabel}
              disabled={disabled}
              onClick={handleTrailingClick}
              className={cn(
                "size-size-xs rounded-corner-radius-full flex shrink-0 cursor-pointer items-center justify-center outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)] disabled:cursor-not-allowed [&>svg]:size-6",
                floating ? "ml-space-4" : "ml-[20px]",
                disabled
                  ? "text-semantic-fg-disabled"
                  : isInvalid
                    ? "text-semantic-fg-error"
                    : isPassword
                      ? "text-semantic-fg-base"
                      : "text-semantic-fg-subtle",
              )}
            >
              {isPassword ? <PasswordIcon aria-hidden /> : trailingIcon}
            </button>
          ) : (
            <span
              aria-hidden
              className={cn(
                "size-size-xs flex shrink-0 items-center justify-center [&>svg]:size-6",
                floating ? "ml-space-4" : "ml-[20px]",
                !disabled && isInvalid
                  ? "text-semantic-fg-error"
                  : "text-semantic-fg-subtle",
              )}
            >
              {trailingIcon}
            </span>
          )
        ) : null}
      </div>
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

export { TextField };
export type { TextFieldProps, TextFieldVariant };
