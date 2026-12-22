import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import { RadioButton, RadioGroup } from "./RadioButton";

const meta = {
  title: "Atoms/RadioButton",
  component: RadioGroup,
  args: { "aria-label": "Delivery", onValueChange: fn() },
  render: (args) => (
    <RadioGroup {...args}>
      <RadioButton value="standard" label="Standard delivery" />
      <RadioButton value="express" label="Express delivery" />
      <RadioButton value="pickup" label="Pick up" disabled />
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("radio", { name: "Express delivery" }),
    );
    await expect(args.onValueChange).toHaveBeenCalledWith("express");
  },
};

const Selected: Story = {
  args: { defaultValue: "standard" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const standard = canvas.getByRole("radio", { name: "Standard delivery" });
    await expect(standard).toBeChecked();
    standard.focus();
    // Radix selects on the focus move, which it runs while the key is still down.
    await userEvent.keyboard("{ArrowDown>}");
    const express = canvas.getByRole("radio", { name: "Express delivery" });
    await waitFor(() => expect(express).toBeChecked());
    await userEvent.keyboard("{/ArrowDown}");
  },
};

const Invalid: Story = {
  args: { isInvalid: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("radiogroup", { name: "Delivery" }),
    ).toHaveAttribute("aria-invalid", "true");
  },
};

const InvalidSelected: Story = {
  args: { isInvalid: true, defaultValue: "express" },
};

const Disabled: Story = {
  args: { disabled: true, defaultValue: "standard" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("radio", { name: "Standard delivery" }),
    ).toBeDisabled();
    // A label disabled only through the group looks like the label of a disabled item.
    const groupDisabled = getComputedStyle(
      canvas.getByText("Standard delivery"),
    );
    const itemDisabled = getComputedStyle(canvas.getByText("Pick up"));
    await expect(groupDisabled.color).toBe(itemDisabled.color);
    await expect(groupDisabled.cursor).toBe("not-allowed");
  },
};

export default meta;
export { Default, Disabled, Invalid, InvalidSelected, Selected };
