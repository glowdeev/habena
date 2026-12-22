import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { Spinner } from "./Spinner";

const meta = {
  title: "Atoms/Spinner",
  component: Spinner,
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
} satisfies Meta<typeof Spinner>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const spinner = canvas.getByRole("progressbar", { name: "Loading" });
    await expect(spinner).toHaveAttribute("aria-busy", "true");
  },
};

const Small: Story = { args: { size: "small" } };

const Medium: Story = { args: { size: "medium" } };

const CustomLabel: Story = {
  args: { label: "Loading reports" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("progressbar", { name: "Loading reports" }),
    ).toBeVisible();
  },
};

export default meta;
export { CustomLabel, Default, Medium, Small };
