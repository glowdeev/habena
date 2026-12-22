"use client";

import type { ComponentProps } from "react";
import { useRef } from "react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { IconOutlineCancel } from "../icons/outline/general/IconOutlineCancel";
import { cn } from "../utils/cn";

type DialogProps = ComponentProps<typeof DialogPrimitive.Root>;
type DialogTriggerProps = ComponentProps<typeof DialogPrimitive.Trigger>;
type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content>;
type DialogTitleProps = ComponentProps<typeof DialogPrimitive.Title>;
type DialogDescriptionProps = ComponentProps<
  typeof DialogPrimitive.Description
>;
type DialogCloseProps = ComponentProps<typeof DialogPrimitive.Close>;

interface DialogHeaderProps extends ComponentProps<"div"> {
  /** Shows the close X at the end of the header. */
  showCloseButton?: boolean;
  /** Accessible name of the close X. Localize it. */
  closeLabel?: string;
}

type DialogBodyProps = ComponentProps<"div">;
type DialogFooterProps = ComponentProps<"div">;

function Dialog(props: DialogProps) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger(props: DialogTriggerProps) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogClose(props: DialogCloseProps) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogContent({
  className,
  children,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onInteractOutside,
  ...props
}: DialogContentProps) {
  const openerRef = useRef<HTMLElement | null>(null);

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        data-slot="dialog-overlay"
        className="bg-semantic-bg-overlay data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50"
      />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          // 24px radius and the elevation/high shadow have no tokens.
          "bg-semantic-bg-surface gap-space-4 p-space-6 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[480px] max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-[24px] shadow-[0_0_1px_0_rgba(20,20,20,0.12),0_8px_16px_8px_rgba(20,20,20,0.04)] outline-none",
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
        // Radix returns focus only to a Trigger; a controlled dialog opened by any button
        // would leave focus on the body.
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          const opener = openerRef.current;
          openerRef.current = null;
          if (event.defaultPrevented || !opener?.isConnected) return;
          event.preventDefault();
          opener.focus();
        }}
        // A toast sits above the overlay; clicking it must not close the dialog.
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
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

function DialogHeader({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  ...props
}: DialogHeaderProps) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "gap-space-4 flex w-full items-center justify-between",
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <DialogPrimitive.Close
          aria-label={closeLabel}
          className="text-semantic-fg-base hover:bg-semantic-bg-interactive-primary focus-visible:ring-semantic-accent-moderate size-size-xs flex shrink-0 cursor-pointer items-center justify-center rounded-full outline-none focus-visible:ring-2"
        >
          <IconOutlineCancel aria-hidden className="size-size-xs" />
        </DialogPrimitive.Close>
      ) : null}
    </div>
  );
}

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "text-semantic-fg-base font-typography-font-weight-bold min-w-0 text-lg leading-[1.2]",
        className,
      )}
      {...props}
    />
  );
}

function DialogBody({ className, ...props }: DialogBodyProps) {
  return (
    <div
      data-slot="dialog-body"
      className={cn(
        "text-semantic-fg-muted font-typography-font-weight-regular flex w-full flex-col text-base leading-normal",
        className,
      )}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-semantic-fg-muted font-typography-font-weight-regular text-base leading-normal",
        className,
      )}
      {...props}
    />
  );
}

function DialogFooter({ className, ...props }: DialogFooterProps) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "gap-space-3 flex w-full flex-wrap items-center justify-end",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
};
export type {
  DialogBodyProps,
  DialogCloseProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterProps,
  DialogHeaderProps,
  DialogProps,
  DialogTitleProps,
  DialogTriggerProps,
};
