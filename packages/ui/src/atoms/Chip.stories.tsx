import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { Chip } from "./Chip";

const avatar =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><rect width='24' height='24' fill='%23ffaea3'/><circle cx='12' cy='10' r='4' fill='%23b62e2b'/></svg>";

const meta = {
  title: "Atoms/Chip",
  component: Chip,
  args: { label: "Design", onSelectedChange: fn() },
  argTypes: {
    iconPosition: {
      control: "select",
      options: ["none", "leading", "trailing"],
    },
  },
} satisfies Meta<typeof Chip>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const Selected: Story = { args: { isSelected: true } };

const LeadingIcon: Story = { args: { iconPosition: "leading" } };

const TrailingIconSelected: Story = {
  args: { iconPosition: "trailing", isSelected: true },
};

const WithAvatar: Story = {
  args: { label: "James", avatarSrc: avatar, iconPosition: "trailing" },
};

const Invalid: Story = { args: { isInvalid: true } };

const Disabled: Story = { args: { disabled: true } };

const Skeleton: Story = { args: { isSkeleton: true } };

const TogglesSelection: Story = {
  render: function Render(args) {
    const [isSelected, setIsSelected] = useState(false);
    return (
      <Chip
        {...args}
        iconPosition="trailing"
        isSelected={isSelected}
        onSelectedChange={(next) => {
          setIsSelected(next);
          args.onSelectedChange?.(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const chip = canvas.getByRole("button", { name: "Design" });

    await expect(chip).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(chip);
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    await expect(args.onSelectedChange).toHaveBeenLastCalledWith(true);
  },
};

export default meta;
export {
  Default,
  Disabled,
  Invalid,
  LeadingIcon,
  Selected,
  Skeleton,
  TogglesSelection,
  TrailingIconSelected,
  WithAvatar,
};
