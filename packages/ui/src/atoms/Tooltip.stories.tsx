import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";

import { Button } from "./Button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip";

const meta = {
  title: "Atoms/Tooltip",
  component: Tooltip,
  render: (args) => (
    <div className="p-space-12 flex justify-center">
      <Tooltip {...args}>
        <TooltipTrigger asChild>
          <Button variant="outline">Status</Button>
        </TooltipTrigger>
        <TooltipContent>Updated by the owner after review</TooltipContent>
      </Tooltip>
    </div>
  ),
} satisfies Meta<typeof Tooltip>;

type Story = StoryObj<typeof meta>;

const Contrast: Story = { args: { defaultOpen: true } };

const Subtle: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div className="p-space-12 flex justify-center">
      <Tooltip {...args}>
        <TooltipTrigger asChild>
          <Button variant="outline">Status</Button>
        </TooltipTrigger>
        <TooltipContent variant="subtle">
          Updated by the owner after review
        </TooltipContent>
      </Tooltip>
    </div>
  ),
};

const Accent: Story = {
  args: { defaultOpen: true },
  render: (args) => (
    <div className="p-space-12 flex justify-center">
      <Tooltip {...args}>
        <TooltipTrigger asChild>
          <Button variant="outline">Status</Button>
        </TooltipTrigger>
        <TooltipContent variant="accent">
          Updated by the owner after review
        </TooltipContent>
      </Tooltip>
    </div>
  ),
};

const OpensOnFocus: Story = {
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.tab();
    await expect(
      await body.findByRole("tooltip", {
        name: "Updated by the owner after review",
      }),
    ).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("tooltip")).toBeNull());
  },
};

export default meta;
export { Accent, Contrast, OpensOnFocus, Subtle };
