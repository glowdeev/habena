"use client";

import type { ClipboardEvent, KeyboardEvent } from "react";
import { useEffect, useId, useRef, useState } from "react";

import { cn } from "../utils/cn";

interface PinInputProps {
  /** The whole code, one digit per cell. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Called once every cell holds a digit. */
  onComplete?: (value: string) => void;
  // No Figma design yet.
  /** Number of cells, 1 to 8. */
  length?: number;
  /** Accessible name of the group; each cell reads "label, digit n of N". */
  label?: string;
  isInvalid?: boolean;
  // No Figma design yet.
  /** Shown below the cells; also sets the invalid look. */
  errorMessage?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Shows each digit as a dot, as the kit draws it. */
  mask?: boolean;
  name?: string;
  className?: string;
  onBlur?: () => void;
}

function digitsOnly(value: string, length: number) {
  return value.replace(/\D/g, "").slice(0, length);
}

function PinInput({
  value,
  defaultValue = "",
  onChange,
  onComplete,
  length = 4,
  label = "PIN",
  isInvalid: isInvalidProp = false,
  errorMessage,
  disabled = false,
  autoFocus = false,
  mask = true,
  name,
  className,
  onBlur,
}: PinInputProps) {
  const id = useId();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const hasAutoFocused = useRef(false);

  const count = Math.max(1, Math.min(8, Math.trunc(length) || 4));
  const code = digitsOnly(value ?? internalValue, count);
  const isInvalid = !disabled && (isInvalidProp || Boolean(errorMessage));
  const messageId = `${id}-message`;

  function publish(next: string) {
    if (disabled || next === code) return;
    if (value === undefined) setInternalValue(next);
    onChange?.(next);
    if (next.length === count) onComplete?.(next);
  }

  function focusCell(index: number) {
    inputs.current[Math.max(0, Math.min(index, count - 1))]?.focus();
  }

  function insertDigits(index: number, text: string) {
    const digits = digitsOnly(text, count);
    if (!digits) return;
    const start = digits.length === count ? 0 : Math.min(index, code.length);
    const next = (
      code.slice(0, start) +
      digits +
      code.slice(start + digits.length)
    ).slice(0, count);
    publish(next);
    focusCell(start + digits.length);
  }

  function handleChange(index: number, text: string) {
    if (text === "") {
      publish(code.slice(0, index) + code.slice(index + 1));
      return;
    }
    insertDigits(index, text);
  }

  function handleKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (event.key === "Backspace" && !code[index] && index > 0) {
      event.preventDefault();
      publish(code.slice(0, index - 1) + code.slice(index));
      focusCell(index - 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      focusCell(index - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      focusCell(Math.min(index + 1, code.length));
    }
  }

  function handlePaste(index: number, event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    insertDigits(index, event.clipboardData.getData("text"));
  }

  // Native autoFocus only acts at mount, so a cell that mounts disabled would never get focus.
  useEffect(() => {
    if (!autoFocus || disabled || hasAutoFocused.current) return;
    hasAutoFocused.current = true;
    inputs.current[Math.min(code.length, count - 1)]?.focus();
  }, [autoFocus, disabled, code.length, count]);

  return (
    <div
      data-slot="pin-input"
      className={cn("gap-space-2 flex flex-col font-sans", className)}
    >
      <div
        role="group"
        aria-label={label}
        className="gap-space-4 flex flex-wrap justify-center"
      >
        {Array.from({ length: count }, (_, index) => (
          <div
            key={index}
            className="flex size-[50px] items-center justify-center"
          >
            <input
              ref={(input) => {
                inputs.current[index] = input;
              }}
              type="text"
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`${label}, digit ${index + 1} of ${count}`}
              aria-invalid={isInvalid || undefined}
              aria-describedby={
                errorMessage && !disabled ? messageId : undefined
              }
              value={code[index] ?? ""}
              disabled={disabled}
              onChange={(event) => handleChange(index, event.target.value)}
              onKeyDown={(event) => handleKeyDown(index, event)}
              onPaste={(event) => handlePaste(index, event)}
              // Typing into a later empty cell still appends at the end of the code.
              onFocus={(event) => event.target.select()}
              onBlur={onBlur}
              className={cn(
                "size-size-lg rounded-corner-radius-full text-typography-font-size-lg text-center leading-none caret-transparent inset-ring transition-[box-shadow,background-color] outline-none disabled:cursor-not-allowed",
                // A password input would make password managers offer to save the code.
                mask && "[-webkit-text-security:disc]",
                disabled
                  ? "bg-semantic-bg-disabled inset-ring-semantic-border-disabled text-semantic-fg-disabled"
                  : isInvalid
                    ? "bg-semantic-bg-error inset-ring-semantic-border-error text-semantic-fg-error"
                    : cn(
                        "bg-semantic-bg-canvas text-semantic-fg-base hover:inset-ring-semantic-border-muted focus:inset-ring-semantic-accent-moderate focus:ring-4 focus:inset-ring-2 focus:ring-[rgba(114,87,255,0.3)]",
                        code[index]
                          ? "inset-ring-semantic-border-muted"
                          : "inset-ring-semantic-border-subtle",
                      ),
              )}
            />
          </div>
        ))}
      </div>
      {name ? <input type="hidden" name={name} value={code} /> : null}
      {errorMessage && !disabled ? (
        <p
          id={messageId}
          role="alert"
          className="text-typography-font-size-sm text-semantic-fg-error text-center"
        >
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}

export { PinInput };
export type { PinInputProps };
