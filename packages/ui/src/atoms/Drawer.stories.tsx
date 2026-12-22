import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "./Button";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./Drawer";

const meta = {
  title: "Atoms/Drawer",
  component: Drawer,
  args: { onOpenChange: fn() },
  render: (args) => (
    <Drawer {...args}>
      <DrawerTrigger asChild>
        <Button>Open filters</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Filters</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <DrawerDescription>
            Narrow the list by category, date and language.
          </DrawerDescription>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button variant="secondary">Clear</Button>
          </DrawerClose>
          <DrawerClose asChild>
            <Button>Show results</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  ),
} satisfies Meta<typeof Drawer>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const Open: Story = { args: { defaultOpen: true } };

const OpensAndCloses: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));
    const drawer = await body.findByRole("dialog", { name: "Filters" });
    // The content slides and fades in.
    await waitFor(() => expect(drawer).toBeVisible());

    await userEvent.click(
      within(drawer).getByRole("button", { name: "Close" }),
    );
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());

    await userEvent.click(canvas.getByRole("button", { name: "Open filters" }));
    await body.findByRole("dialog");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

const OpenReturnsFocusToTrigger: Story = {
  args: { defaultOpen: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const drawer = await body.findByRole("dialog", { name: "Filters" });
    await waitFor(() => expect(drawer).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    const trigger = within(canvasElement).getByRole("button", {
      name: "Open filters",
    });
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};

function ControlledDrawer() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Show summary</Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Summary</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    </>
  );
}

const ControlledReturnsFocus: Story = {
  render: () => <ControlledDrawer />,
  play: async ({ canvasElement }) => {
    const opener = within(canvasElement).getByRole("button", {
      name: "Show summary",
    });
    await userEvent.click(opener);
    const body = within(canvasElement.ownerDocument.body);
    const drawer = await body.findByRole("dialog", { name: "Summary" });
    await waitFor(() => expect(drawer).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

export default meta;
export {
  ControlledReturnsFocus,
  Default,
  Open,
  OpenReturnsFocusToTrigger,
  OpensAndCloses,
};
