"use client";

import type { CSSProperties } from "react";
import type { ToasterProps } from "sonner";
import { Toaster as Sonner, toast } from "sonner";

import { useTheme } from "../context/ContextTheme";
import { IconOutlineCancel } from "../icons/outline/general/IconOutlineCancel";

// The web frames draw the toast 420px wide (the mobile kit uses 361px); sonner reads --width.
const toasterStyle = { "--width": "420px" } as CSSProperties;

// No status icon in the kit design. A title with a description is the bold status-coloured
// title; a lone title reads as the message row. Classes stay literal so Tailwind can scan them.
const toastClassNames = {
  toast:
    "flex w-full items-center gap-space-3 rounded-lg font-sans px-space-4 py-space-3 shadow-[0_4px_16px_rgba(0,0,0,0.12)] [&_[data-title]:has(+[data-description])]:font-typography-font-weight-bold [&_[data-title]:has(+[data-description])]:leading-none",
  content: "flex min-w-0 flex-1 flex-col gap-space-1",
  title:
    "text-sm leading-normal font-typography-font-weight-regular text-semantic-fg-base",
  description:
    "text-sm leading-normal font-typography-font-weight-regular text-semantic-fg-base",
  icon: "hidden",
  closeButton:
    "order-last flex size-[20px] shrink-0 cursor-pointer items-center justify-center rounded-full text-semantic-fg-base outline-none hover:bg-semantic-bg-interactive-primary focus-visible:ring-2 focus-visible:ring-semantic-accent-moderate",
  actionButton:
    "shrink-0 cursor-pointer text-sm font-typography-font-weight-bold text-semantic-fg-link",
  cancelButton: "shrink-0 cursor-pointer text-sm text-semantic-fg-muted",
  default: "bg-semantic-bg-info",
  info: "bg-semantic-bg-info [&_[data-title]:has(+[data-description])]:text-semantic-fg-info",
  success:
    "bg-semantic-bg-success [&_[data-title]:has(+[data-description])]:text-semantic-fg-success",
  warning:
    "bg-semantic-bg-warning [&_[data-title]:has(+[data-description])]:text-semantic-fg-warning",
  error:
    "bg-semantic-bg-error [&_[data-title]:has(+[data-description])]:text-semantic-fg-error",
};

function Toaster({ toastOptions, ...props }: ToasterProps) {
  const { themeMode } = useTheme();

  return (
    <Sonner
      theme={themeMode === "auto" ? "system" : themeMode}
      position="top-center"
      offset={16}
      closeButton
      className="toaster group"
      style={toasterStyle}
      icons={{
        close: <IconOutlineCancel aria-hidden className="size-[20px]" />,
      }}
      toastOptions={{
        unstyled: true,
        closeButtonAriaLabel: "Dismiss",
        ...toastOptions,
        classNames: { ...toastClassNames, ...toastOptions?.classNames },
      }}
      {...props}
    />
  );
}

export { Toaster, toast };
