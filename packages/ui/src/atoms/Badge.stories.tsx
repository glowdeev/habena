import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "./Badge";

const statuses = ["success", "error", "warning", "info"] as const;

const meta = {
  title: "Atoms/Badge",
  component: Badge,
  args: { label: "Paid", status: "success" },
  argTypes: {
    status: { control: "select", options: statuses },
    contrast: { control: "select", options: ["low", "high"] },
    leadingIcon: { control: "select", options: ["none", "icon"] },
  },
} satisfies Meta<typeof Badge>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const WithIcon: Story = { args: { leadingIcon: "icon" } };

const LowContrast: Story = {
  render: (args) => (
    <div className="gap-space-2 flex flex-wrap">
      {statuses.map((status) => (
        <Badge
          key={status}
          {...args}
          status={status}
          leadingIcon="icon"
          label={status}
        />
      ))}
    </div>
  ),
};

const HighContrast: Story = {
  render: (args) => (
    <div className="gap-space-2 flex flex-wrap">
      {statuses.map((status) => (
        <Badge
          key={status}
          {...args}
          status={status}
          contrast="high"
          leadingIcon="icon"
          label={status}
        />
      ))}
    </div>
  ),
};

export default meta;
export { Default, HighContrast, LowContrast, WithIcon };
