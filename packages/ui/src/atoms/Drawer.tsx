"use client";

import type { ComponentProps } from "react";
import { useRef } from "react";
import { Dialog as DrawerPrimitive } from "radix-ui";

import { IconOutlineCancel } from "../icons/outline/general/IconOutlineCancel";
import { cn } from "../utils/cn";

type DrawerProps = ComponentProps<typeof DrawerPrimitive.Root>;
type DrawerTriggerProps = ComponentProps<typeof DrawerPrimitive.Trigger>;
type DrawerContentProps = ComponentProps<typeof DrawerPrimitive.Content>;
type DrawerTitleProps = ComponentProps<typeof DrawerPrimitive.Title>;
type DrawerDescriptionProps = ComponentProps<
  typeof DrawerPrimitive.Description
>;
type DrawerCloseProps = ComponentProps<typeof DrawerPrimitive.Close>;

interface DrawerHeaderProps extends ComponentProps<"div"> {
  /** Shows the close X at the end of the header. */
  showCloseButton?: boolean;
  /** Accessible name of the close X. Localize it. */
  closeLabel?: string;
}

type DrawerBodyProps = ComponentProps<"div">;
type DrawerFooterProps = ComponentProps<"div">;

function Drawer(props: DrawerProps) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
}

function DrawerTrigger(props: DrawerTriggerProps) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerClose(props: DrawerCloseProps) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerContent({
  className,
  children,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onInteractOutside,
  ...props
}: DrawerContentProps) {
  const openerRef = useRef<HTMLElement | null>(null);

  return (
    <DrawerPrimitive.Portal>
      <DrawerPrimitive.Overlay
        data-slot="drawer-overlay"
        className="bg-semantic-bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50"
      />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          // The elevation/high shadow has no token.
          "bg-semantic-bg-surface gap-space-6 p-space-6 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right fixed inset-y-0 right-0 z-50 flex h-dvh w-[440px] max-w-full flex-col overflow-y-auto shadow-[0_0_1px_0_rgba(20,20,20,0.12),0_8px_16px_8px_rgba(20,20,20,0.04)] outline-none data-[state=closed]:duration-200 data-[state=open]:duration-300",
          className,
        )}
        {...props}
        onOpenAutoFocus={(event) => {
          const active = document.activeElement;
          // With nothing focused, keep Radix's own return to the Trigger.
          openerRef.current =
            active instanceof HTMLElement &&
            active !== document.body &&
            active !== document.documentElement
              ? active
              : null;
          onOpenAutoFocus?.(event);
        }}
        // Radix returns focus only to a Trigger; a controlled drawer opened by any button
        // would leave focus on the body.
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          const opener = openerRef.current;
          openerRef.current = null;
          if (event.defaultPrevented || !opener?.isConnected) return;
          event.preventDefault();
          opener.focus();
        }}
        // A toast sits above the overlay; clicking it must not close the drawer.
        onInteractOutside={(event) => {
          onInteractOutside?.(event);
          const target = event.target;
          if (
            target instanceof Element &&
            target.closest("[data-sonner-toaster]")
          )
            event.preventDefault();
        }}
      >
        {children}
      </DrawerPrimitive.Content>
    </DrawerPrimitive.Portal>
  );
}

function DrawerHeader({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: DrawerHeaderProps) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "gap-space-4 flex w-full shrink-0 items-center justify-between",
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <DrawerPrimitive.Close
          aria-label={closeLabel}
          className="text-semantic-fg-base hover:bg-semantic-bg-interactive-primary focus-visible:ring-semantic-accent-moderate size-size-xs flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2"
        >
          <IconOutlineCancel aria-hidden className="size-size-xs" />
        </DrawerPrimitive.Close>
      ) : null}
    </div>
  );
}

function DrawerTitle({ className, ...props }: DrawerTitleProps) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn(
        "text-semantic-fg-base font-typography-font-weight-bold min-w-0 text-lg leading-[1.2]",
        className,
      )}
      {...props}
    />
  );
}

function DrawerDescription({ className, ...props }: DrawerDescriptionProps) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn(
        "text-semantic-fg-muted font-typography-font-weight-regular text-base leading-normal",
        className,
      )}
      {...props}
    />
  );
}

function DrawerBody({ className, ...props }: DrawerBodyProps) {
  return (
    <div
      data-slot="drawer-body"
      className={cn(
        "text-semantic-fg-base gap-space-4 flex min-h-0 w-full flex-1 flex-col text-base leading-normal",
        className,
      )}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: DrawerFooterProps) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "gap-space-3 flex w-full shrink-0 flex-wrap items-center justify-end",
        className,
      )}
      {...props}
    />
  );
}

export {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
};
export type {
  DrawerBodyProps,
  DrawerCloseProps,
  DrawerContentProps,
  DrawerDescriptionProps,
  DrawerFooterProps,
  DrawerHeaderProps,
  DrawerProps,
  DrawerTitleProps,
  DrawerTriggerProps,
};
