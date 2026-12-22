import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "./Button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./Dialog";
import { toast, Toaster } from "./Toast";

const meta = {
  title: "Atoms/Dialog",
  component: Dialog,
  args: { onOpenChange: fn() },
  render: (args) => (
    <Dialog {...args}>
      <DialogTrigger asChild>
        <Button>Delete project</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete project?</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>
            People who already have access keep it.
          </DialogDescription>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button>Confirm</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
} satisfies Meta<typeof Dialog>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const Open: Story = { args: { defaultOpen: true } };

const OpensAndCloses: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      canvas.getByRole("button", { name: "Delete project" }),
    );
    const dialog = await body.findByRole("dialog", { name: "Delete project?" });
    // The content fades in from opacity 0.
    await waitFor(() => expect(dialog).toBeVisible());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true);

    await userEvent.click(
      within(dialog).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());

    await userEvent.click(
      canvas.getByRole("button", { name: "Delete project" }),
    );
    await body.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

const WithoutCloseButton: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <Dialog {...args}>
      <DialogContent>
        <DialogHeader showCloseButton={false}>
          <DialogTitle>Report ready</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <DialogDescription>Your team can now read it.</DialogDescription>
        </DialogBody>
        <DialogFooter>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

function ControlledDialog() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Remove address</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove address?</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}

const ControlledReturnsFocus: Story = {
  render: () => <ControlledDialog />,
  play: async ({ canvasElement }) => {
    const opener = within(canvasElement).getByRole("button", {
      name: "Remove address",
    });
    await userEvent.click(opener);
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog", { name: "Remove address?" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

const OpenReturnsFocusToTrigger: Story = {
  args: { defaultOpen: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog", { name: "Delete project?" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    const trigger = within(canvasElement).getByRole("button", {
      name: "Delete project",
    });
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

const ToastClickKeepsOpen: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <>
      {/* As in the app layout: a modal turns off pointer events on the body. */}
      <Toaster className="toaster group pointer-events-auto" duration={60000} />
      <Dialog {...args}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit address</DialogTitle>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => toast("Address saved")}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  ),
  play: async ({ args, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const dialog = await body.findByRole("dialog", { name: "Edit address" });
    await waitFor(() => expect(dialog).toBeVisible());
    await userEvent.click(within(dialog).getByRole("button", { name: "Save" }));
    const message = await body.findByText("Address saved");
    await waitFor(() => expect(message).toBeVisible());
    await userEvent.click(message);
    await expect(dialog).toHaveAttribute("data-state", "open");
    await expect(args.onOpenChange).not.toHaveBeenCalledWith(false);
    toast.dismiss();
  },
};

export default meta;
export {
  ControlledReturnsFocus,
  Default,
  Open,
  OpenReturnsFocusToTrigger,
  OpensAndCloses,
  ToastClickKeepsOpen,
  WithoutCloseButton,
};
