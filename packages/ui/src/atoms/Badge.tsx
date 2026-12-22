import type { ComponentProps, ComponentType, SVGProps } from "react";

import { IconOutlineCircleWarning } from "../icons/outline/alerts/IconOutlineCircleWarning";
import { IconOutlineCancel } from "../icons/outline/general/IconOutlineCancel";
import { IconOutlineCheck } from "../icons/outline/general/IconOutlineCheck";
import { IconOutlineInfoCircle } from "../icons/outline/general/IconOutlineInfoCircle";
import { cn } from "../utils/cn";

type BadgeStatus = "success" | "error" | "warning" | "info";
type BadgeContrast = "low" | "high";
type BadgeLeadingIcon = "none" | "icon";

interface BadgeProps extends Omit<ComponentProps<"span">, "children"> {
  status?: BadgeStatus;
  contrast?: BadgeContrast;
  /** The glyph is fixed by status. */
  leadingIcon?: BadgeLeadingIcon;
  /** Visible text and accessible name; state the status in words. */
  label: string;
}

const statusIcons: Record<
  BadgeStatus,
  ComponentType<SVGProps<SVGSVGElement>>
> = {
  success: IconOutlineCheck,
  error: IconOutlineCancel,
  warning: IconOutlineCircleWarning,
  info: IconOutlineInfoCircle,
};

const statusClasses: Record<BadgeStatus, Record<BadgeContrast, string>> = {
  success: {
    low: "bg-semantic-bg-success text-semantic-fg-success",
    high: "bg-semantic-bg-success-contrast text-semantic-fg-static-light",
  },
  error: {
    low: "bg-semantic-bg-error text-semantic-fg-error",
    high: "bg-semantic-bg-error-contrast text-semantic-fg-static-light",
  },
  warning: {
    low: "bg-semantic-bg-warning text-semantic-fg-warning",
    high: "bg-semantic-bg-warning-contrast text-semantic-fg-static-dark",
  },
  info: {
    low: "bg-semantic-bg-info text-semantic-fg-info",
    high: "bg-semantic-bg-info-contrast text-semantic-fg-static-light",
  },
};

function Badge({
  status = "success",
  contrast = "low",
  leadingIcon = "none",
  label,
  className,
  ...props
}: BadgeProps) {
  const Icon = leadingIcon === "icon" ? statusIcons[status] : undefined;

  return (
    <span
      data-slot="badge"
      className={cn(
        "px-space-4 py-space-2 gap-space-2 font-typography-font-weight-bold inline-flex max-w-full items-center self-start overflow-hidden rounded-xl text-base leading-none whitespace-nowrap",
        statusClasses[status][contrast],
        className,
      )}
      {...props}
    >
      {Icon ? <Icon aria-hidden className="size-size-2xs shrink-0" /> : null}
      <span className="truncate">{label}</span>
    </span>
  );
}

export { Badge };
export type { BadgeContrast, BadgeLeadingIcon, BadgeProps, BadgeStatus };
