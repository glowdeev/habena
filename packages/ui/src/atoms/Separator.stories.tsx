import type { Meta, StoryObj } from "@storybook/react-vite";

import { Separator } from "./Separator";

const meta = {
  title: "Atoms/Separator",
  component: Separator,
} satisfies Meta<typeof Separator>;

type Story = StoryObj<typeof meta>;

const Horizontal: Story = {
  render: (args) => (
    <div className="w-64 text-sm">
      <p>Free plan</p>
      <Separator {...args} className="my-3" />
      <p>Premium plan</p>
    </div>
  ),
};

const Vertical: Story = {
  args: { orientation: "vertical" },
  render: (args) => (
    <div className="flex h-10 items-center gap-3 text-sm">
      <span>Projects</span>
      <Separator {...args} />
      <span>Members</span>
    </div>
  ),
};

export default meta;
export { Horizontal, Vertical };
