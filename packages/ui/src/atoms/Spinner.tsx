import type { ComponentProps } from "react";

import { cn } from "../utils/cn";

type SpinnerSize = "small" | "medium" | "large";

interface SpinnerProps extends Omit<ComponentProps<"span">, "children"> {
  /** small 20 px (small button), medium 24 px (other buttons), large 32 px (kit master). */
  size?: SpinnerSize;
  /** Accessible name; give a task-specific name when the page does not say what loads. */
  label?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  small: "size-5",
  medium: "size-size-xs",
  large: "size-size-sm",
};

// The web icon set has no icons/loader glyph, so its eight rays are drawn here.
const rays = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI) / 4;
  return {
    x1: 16 + Math.sin(angle) * 6.67,
    y1: 16 - Math.cos(angle) * 6.67,
    x2: 16 + Math.sin(angle) * 13.33,
    y2: 16 - Math.cos(angle) * 13.33,
    opacity: 1 - index * 0.11,
  };
});

function Spinner({
  size = "large",
  label = "Loading",
  className,
  ...props
}: SpinnerProps) {
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-busy="true"
      aria-live="polite"
      data-slot="spinner"
      className={cn(
        "text-semantic-accent-bold inline-flex shrink-0 items-center justify-center",
        sizeClasses[size],
        className,
      )}
      {...props}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        focusable="false"
        className="size-full animate-spin motion-reduce:animate-[spin_2s_linear_infinite]"
      >
        {rays.map((ray) => (
          <line
            key={ray.opacity}
            x1={ray.x1}
            y1={ray.y1}
            x2={ray.x2}
            y2={ray.y2}
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity={ray.opacity}
          />
        ))}
      </svg>
    </span>
  );
}

export { Spinner };
export type { SpinnerProps, SpinnerSize };
