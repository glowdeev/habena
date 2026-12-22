import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { Button } from "./Button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "./Popover";

const meta = {
  title: "Atoms/Popover",
  component: Popover,
  args: { onOpenChange: fn() },
  render: (args) => (
    <div className="p-space-6 flex justify-end">
      <Popover {...args}>
        <PopoverTrigger asChild>
          <Button variant="outline">Notifications</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Notifications">
          <PopoverTitle>Notifications</PopoverTitle>
          <p className="text-semantic-fg-muted text-sm">
            You have no new notifications.
          </p>
        </PopoverContent>
      </Popover>
    </div>
  ),
} satisfies Meta<typeof Popover>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const Open: Story = { args: { defaultOpen: true } };

const OpensAndCloses: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("button", { name: "Notifications" });

    await userEvent.click(trigger);
    const popover = await body.findByRole("dialog", { name: "Notifications" });
    await waitFor(() => expect(popover).toBeVisible());
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
};

export default meta;
export { Default, Open, OpensAndCloses };
