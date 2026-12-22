"use client";

import type { ComponentProps, FormEvent } from "react";
import { useRef } from "react";

import { IconOutlineCancel } from "../icons/outline/general/IconOutlineCancel";
import { IconOutlineSearch } from "../icons/outline/general/IconOutlineSearch";
import { cn } from "../utils/cn";

type SearchBarAppearance = "header" | "page";

interface SearchBarProps extends Omit<
  ComponentProps<"form">,
  "onSubmit" | "onChange" | "role"
> {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  placeholder?: string;
  /** header: the web header pill with a round submit button. page: the kit "Search Bar - Has Container". */
  appearance?: SearchBarAppearance;
  /** Accessible name of the field; defaults to the placeholder. */
  label?: string;
  /** Name of the query field in the submitted form. */
  name?: string;
  disabled?: boolean;
  submitLabel?: string;
  clearLabel?: string;
}

function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search",
  appearance = "page",
  label,
  name = "q",
  disabled = false,
  submitLabel = "Submit search",
  clearLabel = "Clear search",
  className,
  ...props
}: SearchBarProps) {
  const input = useRef<HTMLInputElement>(null);

  const isHeader = appearance === "header";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!disabled) onSubmit(value);
  }

  function handleClear() {
    onChange("");
    input.current?.focus();
  }

  return (
    <form
      {...props}
      role="search"
      data-slot="search-bar"
      onSubmit={handleSubmit}
      className={cn(
        "rounded-corner-radius-full relative flex w-full items-center font-sans transition-shadow focus-within:ring-4 focus-within:ring-[rgba(114,87,255,0.3)]",
        isHeader
          ? "bg-semantic-accent-on-accent h-[42px] max-w-[520px] pr-[44px] pl-[14px]"
          : cn(
              "h-size-lg px-space-4 gap-space-4",
              disabled ? "bg-semantic-bg-disabled" : "bg-semantic-bg-subtle",
            ),
        className,
      )}
    >
      {isHeader ? null : (
        <IconOutlineSearch
          aria-hidden
          className={cn(
            "size-5 shrink-0",
            disabled ? "text-semantic-fg-disabled" : "text-semantic-fg-base",
          )}
        />
      )}
      <input
        ref={input}
        type="search"
        name={name}
        value={value}
        placeholder={placeholder}
        aria-label={label ?? placeholder}
        disabled={disabled}
        autoComplete="off"
        enterKeyHint="search"
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          "text-typography-font-size-md font-typography-font-weight-regular h-full min-w-0 flex-1 bg-transparent leading-none outline-none disabled:cursor-not-allowed [&::-webkit-search-cancel-button]:appearance-none",
          disabled
            ? "text-semantic-fg-disabled"
            : // The header pill stays white in dark mode, so its text stays dark.
              isHeader
              ? "text-semantic-fg-static-dark"
              : "text-semantic-fg-base",
          isHeader
            ? "placeholder:text-semantic-fg-muted"
            : "placeholder:text-semantic-fg-subtle",
        )}
      />
      {isHeader ? (
        <button
          type="submit"
          aria-label={submitLabel}
          disabled={disabled}
          className="bg-semantic-accent-moderate hover:bg-semantic-accent-bold active:bg-semantic-accent-strong text-semantic-accent-on-accent disabled:bg-semantic-bg-disabled absolute top-[5px] right-[5px] flex size-8 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)] disabled:cursor-not-allowed"
        >
          <IconOutlineSearch aria-hidden className="size-[19px]" />
        </button>
      ) : value ? (
        <button
          type="button"
          aria-label={clearLabel}
          disabled={disabled}
          onClick={handleClear}
          className="text-semantic-fg-muted disabled:text-semantic-fg-disabled flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-[rgba(114,87,255,0.3)]"
        >
          <IconOutlineCancel aria-hidden className="size-size-2xs" />
        </button>
      ) : null}
    </form>
  );
}

export { SearchBar };
export type { SearchBarAppearance, SearchBarProps };
