import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { Toggle } from "./Toggle";

const meta = {
  title: "Atoms/Toggle",
  component: Toggle,
  args: { label: "Allow comments", onCheckedChange: fn() },
  argTypes: { size: { control: "select", options: ["medium", "large"] } },
} satisfies Meta<typeof Toggle>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("switch", { name: "Allow comments" }),
    );
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
  },
};

const Checked: Story = {
  args: { checked: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: "Allow comments" }),
    ).toBeChecked();
  },
};

const Medium: Story = { args: { size: "medium", checked: true } };

const WithoutLabel: Story = {
  args: { label: undefined, "aria-label": "Dark mode" },
};

const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("switch", { name: "Allow comments" }),
    ).toBeDisabled();
  },
};

const DisabledChecked: Story = { args: { disabled: true, checked: true } };

export default meta;
export { Checked, Default, Disabled, DisabledChecked, Medium, WithoutLabel };
