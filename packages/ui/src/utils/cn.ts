import { cx } from "class-variance-authority";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge knows only Tailwind's default scales. Without the token names it reads
// `text-typography-font-size-md` as a colour and drops it next to a text colour.
const twMerge = extendTailwindMerge({
  // In Tailwind v4 a `leading-*` class wins over the line height of a font size in any order,
  // so a later font size must not remove an earlier `leading-*`.
  override: { conflictingClassGroups: { "font-size": [] } },
  extend: {
    classGroups: {
      "border-w": [
        {
          border: ["stroke-none", "stroke", "stroke-2", "stroke-4", "stroke-8"],
        },
      ],
    },
    theme: {
      text: [
        "typography-font-size-xs",
        "typography-font-size-sm",
        "typography-font-size-md",
        "typography-font-size-lg",
        "typography-font-size-xl",
        "typography-font-size-2xl",
        "typography-font-size-3xl",
        "typography-font-size-4xl",
      ],
      "font-weight": [
        "typography-font-weight-light",
        "typography-font-weight-regular",
        "typography-font-weight-medium",
        "typography-font-weight-semibold",
        "typography-font-weight-bold",
      ],
      font: [
        "typography-font-family-primary",
        "typography-font-family-secondary",
      ],
      tracking: ["typography-letter-spacing-none"],
      radius: [
        "corner-radius-none",
        "corner-radius-sm",
        "corner-radius-md",
        "corner-radius-lg",
        "corner-radius-xl",
        "corner-radius-full",
      ],
      spacing: [
        "space-1",
        "space-2",
        "space-3",
        "space-4",
        "space-6",
        "space-8",
        "space-10",
        "space-12",
        "space-14",
        "space-16",
        "space-18",
        "space-20",
        "size-2xs",
        "size-xs",
        "size-sm",
        "size-md",
        "size-lg",
        "size-xl",
        "size-2xl",
        "component-checkbox-card-image-size",
      ],
    },
  },
});

const cn = (...inputs: Parameters<typeof cx>) => twMerge(cx(inputs));

export { cn };
