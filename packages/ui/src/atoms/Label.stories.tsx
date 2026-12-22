import type { Meta, StoryObj } from "@storybook/react-vite";

import { Input } from "./Input";
import { Label } from "./Label";

const meta = {
  title: "Atoms/Label",
  component: Label,
  args: { children: "Project name" },
} satisfies Meta<typeof Label>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const WithInput: Story = {
  render: (args) => (
    <div className="grid w-64 gap-2">
      <Label htmlFor="project-name" {...args} />
      <Input id="project-name" placeholder="Website redesign" />
    </div>
  ),
};

export default meta;
export { Default, WithInput };
