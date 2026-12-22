"use client";

import type { VariantProps } from "class-variance-authority";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { Children, cloneElement, Fragment, isValidElement } from "react";
import { cva } from "class-variance-authority";
import { Slot as SlotPrimitive } from "radix-ui";

import { IconSocialButtonApple } from "../icons/social/IconSocialButtonApple";
import { IconSocialButtonAppleWhite } from "../icons/social/IconSocialButtonAppleWhite";
import { IconSocialButtonFacebookWhite } from "../icons/social/IconSocialButtonFacebookWhite";
import { IconSocialButtonGoogle } from "../icons/social/IconSocialButtonGoogle";
import { cn } from "../utils/cn";

type ButtonHierarchy =
  "primary" | "secondary" | "tertiary" | "text" | "destructive";
type ButtonKitSize = "small" | "medium" | "large" | "fullWidth";
type ButtonLegacySize = "default" | "sm" | "lg" | "icon";
type ButtonProvider = "apple" | "google" | "facebook";

interface ButtonProps extends ComponentProps<"button"> {
  /** Legacy look; ignored when `hierarchy` or `provider` is set. */
  variant?: VariantProps<typeof buttonVariants>["variant"];
  /** Legacy sizes (default, sm, lg, icon) or the kit sizes (small, medium, large, fullWidth). */
  size?: ButtonLegacySize | ButtonKitSize | null;
  /** Kit look (Buttons - Small/Medium/Large/Full width). A kit size alone implies primary. */
  hierarchy?: ButtonHierarchy;
  /** Shows the spinner, keeps the children as the accessible name and blocks the action. */
  isLoading?: boolean;
  /** Kit "Buttons - Single Sign On" block button; `hierarchy` and `size` do not apply. */
  provider?: ButtonProvider;
  asChild?: boolean;
}

interface HierarchyLook {
  rest: string;
  interactive: string;
  loading: string;
}

const buttonVariants = cva(
  "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs",
        destructive:
          "bg-destructive hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60 text-white shadow-xs",
        outline:
          "bg-background hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 border shadow-xs",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 shadow-xs",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const kitBase =
  "rounded-corner-radius-full text-typography-font-size-md font-typography-font-weight-bold relative inline-flex shrink-0 cursor-pointer items-center justify-center leading-none whitespace-nowrap transition-[background-color,box-shadow,color] outline-none select-none focus-visible:ring-4 disabled:pointer-events-none aria-disabled:pointer-events-none [&>svg]:pointer-events-none [&>svg]:shrink-0";

const kitDisabled =
  "disabled:bg-semantic-bg-disabled disabled:text-semantic-fg-disabled aria-disabled:bg-semantic-bg-disabled aria-disabled:text-semantic-fg-disabled disabled:shadow-none aria-disabled:shadow-none";

const focusRing = "focus-visible:ring-[rgba(114,87,255,0.3)]";

// The depth shadows of secondary are raw hex values in Figma; no token exists.
const hierarchies: Record<ButtonHierarchy, HierarchyLook> = {
  primary: {
    rest: `bg-semantic-accent-moderate text-semantic-accent-on-accent shadow-[0_5px_0_0_var(--semantic-accent-bold)] ${focusRing}`,
    interactive:
      "hover:bg-semantic-accent-bold hover:shadow-[0_5px_0_0_var(--semantic-accent-strong)] active:bg-semantic-accent-strong active:shadow-[0_5px_0_0_var(--semantic-accent-intense)]",
    loading: "bg-semantic-accent-subtle",
  },
  secondary: {
    rest: `bg-semantic-accent-subtle text-semantic-accent-bold shadow-[0_5px_0_0_#EDD9CC] ${focusRing}`,
    interactive:
      "hover:bg-semantic-accent-muted hover:shadow-[0_5px_0_0_#D8BCAF] active:bg-semantic-accent-dim active:shadow-[0_5px_0_0_#D8BCAF]",
    loading: "bg-semantic-accent-subtle",
  },
  tertiary: {
    rest: `text-semantic-accent-bold inset-ring-semantic-accent-bold disabled:inset-ring-semantic-fg-disabled aria-disabled:inset-ring-semantic-fg-disabled focus-visible:bg-semantic-bg-canvas bg-transparent inset-ring ${focusRing}`,
    interactive:
      "hover:bg-semantic-accent-subtle active:bg-semantic-accent-muted",
    loading: "bg-transparent",
  },
  text: {
    rest: `text-semantic-accent-bold focus-visible:bg-semantic-bg-canvas bg-transparent ${focusRing}`,
    interactive:
      "hover:bg-semantic-accent-subtle active:bg-semantic-accent-muted",
    loading: "bg-transparent",
  },
  destructive: {
    rest: "bg-semantic-bg-danger-primary text-semantic-accent-on-accent focus-visible:ring-[rgba(255,82,38,0.3)]",
    interactive:
      "hover:bg-semantic-bg-danger-secondary active:bg-semantic-bg-danger-tertiary",
    // No Figma design yet.
    loading: "bg-semantic-accent-subtle",
  },
};

// Icon paddings follow the spec's leading, trailing and iconOnly layouts.
const kitSizes: Record<ButtonKitSize, string> = {
  small:
    "py-space-2 px-space-4 gap-space-1 has-[>svg:first-child:not(:last-child)]:ps-space-2 has-[>svg:first-child:not(:last-child)]:pe-space-3 has-[>svg:last-child:not(:first-child)]:ps-space-3 has-[>svg:last-child:not(:first-child)]:pe-space-2 has-[>svg:only-child]:p-space-2 [&>svg]:size-4",
  medium:
    "py-space-3 px-space-6 gap-space-1 has-[>svg]:py-space-2 has-[>svg:last-child:not(:first-child)]:pe-[20px] has-[>svg:only-child]:p-space-2 [&>svg]:size-6",
  large:
    "py-space-4 px-space-8 gap-space-2 has-[>svg]:py-space-3 has-[>svg:only-child]:p-space-3 [&>svg]:size-6",
  fullWidth: "h-size-lg px-space-6 gap-space-2 w-full [&>svg]:size-6",
};

// Small and medium loading buttons shrink to the spinner, as in the spec.
const kitLoadingSizes: Partial<Record<ButtonKitSize, string>> = {
  small: "py-[6px] px-[11px]",
  medium: "py-space-2 px-space-6",
};

const providers: Record<ButtonProvider, string> = {
  apple:
    "bg-semantic-social-apple-primary text-semantic-fg-on-contrast hover:bg-semantic-social-apple-secondary active:bg-semantic-social-apple-tertiary",
  google:
    "bg-semantic-social-google-primary text-semantic-fg-static-dark hover:bg-semantic-social-google-secondary active:bg-semantic-social-google-tertiary",
  facebook:
    "bg-semantic-social-facebook-primary text-semantic-accent-on-accent hover:bg-semantic-social-facebook-secondary active:bg-semantic-social-facebook-tertiary",
};

// Atoms may not compose other atoms, so the Spinner's eight rays are drawn here too.
const loaderRays = Array.from({ length: 8 }, (_, index) => {
  const angle = (index * Math.PI) / 4;
  return {
    x1: 16 + Math.sin(angle) * 6.67,
    y1: 16 - Math.cos(angle) * 6.67,
    x2: 16 + Math.sin(angle) * 13.33,
    y2: 16 - Math.cos(angle) * 13.33,
    opacity: 1 - index * 0.11,
  };
});

const kitSizeNames: readonly string[] = [
  "small",
  "medium",
  "large",
  "fullWidth",
];

function isKitSize(size: ButtonProps["size"]): size is ButtonKitSize {
  return typeof size === "string" && kitSizeNames.includes(size);
}

function flattenChildren(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? flattenChildren(child.props.children)
      : [child],
  );
}

// Text is wrapped so the leading, trailing and icon-only selectors can see it.
function wrapText(children: ReactNode) {
  return flattenChildren(children).map((child, index) =>
    typeof child === "string" || typeof child === "number" ? (
      <span key={index}>{child}</span>
    ) : isValidElement(child) ? (
      cloneElement(child, { key: index })
    ) : (
      child
    ),
  );
}

function loader(isSmall: boolean) {
  // The span keeps the button's direct-svg padding selectors from matching the loader.
  return (
    <span
      aria-hidden
      data-slot="button-loader"
      className={cn(
        "text-semantic-accent-bold inline-flex shrink-0 items-center justify-center",
        isSmall ? "size-5" : "size-size-xs",
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        focusable="false"
        className="size-full animate-spin motion-reduce:animate-[spin_2s_linear_infinite]"
      >
        {loaderRays.map((ray) => (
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

function providerLogo(provider: ButtonProvider, isIconOnly: boolean) {
  const logoClass = cn(
    "size-size-xs group-disabled:opacity-50 group-aria-disabled:opacity-50",
    !isIconOnly && "left-space-4 absolute top-1/2 -translate-y-1/2",
  );
  if (provider === "google")
    return <IconSocialButtonGoogle aria-hidden className={logoClass} />;
  if (provider === "facebook")
    return <IconSocialButtonFacebookWhite aria-hidden className={logoClass} />;
  // The white Apple logo sits on the dark light-mode fill; dark mode swaps both.
  return (
    <>
      <IconSocialButtonAppleWhite
        aria-hidden
        className={cn(logoClass, "dark:hidden")}
      />
      <IconSocialButtonApple
        aria-hidden
        className={cn(logoClass, "hidden dark:block")}
      />
    </>
  );
}

function Button({
  className,
  variant,
  size,
  hierarchy,
  isLoading: isLoadingProp = false,
  provider,
  asChild = false,
  disabled,
  children,
  onClick,
  ...props
}: ButtonProps) {
  const isKit =
    hierarchy !== undefined || provider !== undefined || isKitSize(size);
  // The single sign-on set has no loading design.
  const isLoading = isLoadingProp && !provider;
  const kitSize: ButtonKitSize = isKitSize(size) ? size : "medium";
  const look = hierarchies[hierarchy ?? "primary"];
  const isBlocked = isLoading || (asChild && disabled === true);
  const shrinksWhileLoading =
    isKit && isLoading && !asChild && kitSize in kitLoadingSizes;
  const isProviderIconOnly =
    provider !== undefined && Children.count(children) === 0;

  const kitClassName = provider
    ? cn(
        kitBase,
        kitDisabled,
        focusRing,
        "group",
        providers[provider],
        isProviderIconOnly ? "p-space-3" : "h-size-lg px-space-12 w-full",
      )
    : cn(
        kitBase,
        kitDisabled,
        look.rest,
        isLoading ? look.loading : look.interactive,
        kitSizes[kitSize],
        shrinksWhileLoading && kitLoadingSizes[kitSize],
      );

  const content: ReactNode = shrinksWhileLoading ? (
    <>
      <span className="sr-only">{children}</span>
      {loader(kitSize === "small")}
    </>
  ) : isKit ? (
    wrapText(children)
  ) : (
    children
  );

  const overlay = isLoading && !shrinksWhileLoading && (
    <span
      aria-hidden
      className="absolute inset-0 flex items-center justify-center"
    >
      {loader(isKit && kitSize === "small")}
    </span>
  );

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (isBlocked) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  const sharedProps = {
    "data-slot": "button",
    "aria-busy": isLoading || undefined,
    className: isKit
      ? cn(kitClassName, isLoading && "text-transparent", className)
      : cn(
          buttonVariants({
            variant,
            size: isKitSize(size) ? undefined : size,
          }),
          isLoading && "relative text-transparent",
          className,
        ),
    onClick: handleClick,
    ...props,
  };

  if (asChild) {
    return (
      <SlotPrimitive.Slot
        {...sharedProps}
        aria-disabled={disabled === true ? true : props["aria-disabled"]}
      >
        {isKit ? (
          <SlotPrimitive.Slottable child={children}>
            {(linkChildren) => wrapText(linkChildren)}
          </SlotPrimitive.Slottable>
        ) : (
          <SlotPrimitive.Slottable>{children}</SlotPrimitive.Slottable>
        )}
        {provider ? providerLogo(provider, isProviderIconOnly) : null}
        {overlay}
      </SlotPrimitive.Slot>
    );
  }

  return (
    <button {...sharedProps} disabled={disabled}>
      {provider ? providerLogo(provider, isProviderIconOnly) : null}
      {content}
      {overlay}
    </button>
  );
}

export { Button, buttonVariants };
export type {
  ButtonHierarchy,
  ButtonKitSize,
  ButtonLegacySize,
  ButtonProps,
  ButtonProvider,
};
