import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { Checkbox } from "./Checkbox";

const meta = {
  title: "Atoms/Checkbox",
  component: Checkbox,
  args: { label: "Email updates", onCheckedChange: fn() },
} satisfies Meta<typeof Checkbox>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Email updates"));
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
  },
};

const Checked: Story = {
  args: { checked: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: "Email updates" }),
    ).toBeChecked();
  },
};

const Indeterminate: Story = {
  args: { checked: "indeterminate", label: "All languages" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: "All languages" }),
    ).toBePartiallyChecked();
  },
};

const WithoutLabel: Story = {
  args: { label: undefined, "aria-label": "Select project" },
};

const Invalid: Story = {
  args: { isInvalid: true, label: "I accept the terms" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: "I accept the terms" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
};

const InvalidChecked: Story = {
  args: { isInvalid: true, checked: true },
};

const Disabled: Story = {
  args: { disabled: true },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const box = canvas.getByRole("checkbox", { name: "Email updates" });
    await expect(box).toBeDisabled();
    await userEvent.click(box, { pointerEventsCheck: 0 });
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};

const DisabledChecked: Story = { args: { disabled: true, checked: true } };

export default meta;
export {
  Checked,
  Default,
  Disabled,
  DisabledChecked,
  Indeterminate,
  Invalid,
  InvalidChecked,
  WithoutLabel,
};
