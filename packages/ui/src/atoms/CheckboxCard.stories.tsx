import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import placeholder from "../assets/placeholder-circle.png";
import { IconOutlineBook } from "../icons/outline/general/IconOutlineBook";
import { imageUrl } from "../utils/image";
import { CheckboxCard } from "./CheckboxCard";

const meta = {
  title: "Atoms/CheckboxCard",
  component: CheckboxCard,
  args: {
    title: "Personal plan",
    description: "One workspace for your own projects.",
    onCheckedChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[480px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CheckboxCard>;

type Story = StoryObj<typeof meta>;

const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const card = canvas.getByRole("checkbox", { name: "Personal plan" });
    await expect(card).toHaveAccessibleDescription(
      "One workspace for your own projects.",
    );
    // Spec: the border sits inside the 16 px padding, so the card is 82 px tall.
    await expect(card.getBoundingClientRect().height).toBe(82);
    await userEvent.click(card);
    await expect(args.onCheckedChange).toHaveBeenCalledWith(true);
  },
};

const Selected: Story = {
  args: { checked: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: "Personal plan" }),
    ).toBeChecked();
  },
};

const WithIcon: Story = {
  args: { leadingArtwork: "icon", artwork: <IconOutlineBook /> },
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole("checkbox", {
      name: "Personal plan",
    });
    await expect(card.getBoundingClientRect().height).toBeCloseTo(89.6, 0);
  },
};

const WithIconSelected: Story = {
  args: { leadingArtwork: "icon", artwork: <IconOutlineBook />, checked: true },
};

const WithImage: Story = {
  args: {
    title: "I work with a team",
    description: "Follow projects and review shared files.",
    leadingArtwork: "image",
    artwork: <img src={imageUrl(placeholder)} alt="" />,
  },
  play: async ({ canvasElement }) => {
    const card = within(canvasElement).getByRole("checkbox", {
      name: "I work with a team",
    });
    const image = card.querySelector("img");
    const tile = image?.parentElement;
    await expect(tile).toHaveAttribute("aria-hidden", "true");
    // The image fills its tile.
    await expect(image?.getBoundingClientRect().width).toBe(
      tile?.getBoundingClientRect().width,
    );
  },
};

const WithoutDescription: Story = { args: { description: undefined } };

const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("checkbox", { name: "Personal plan" }),
    ).toBeDisabled();
  },
};

export default meta;
export {
  Default,
  Disabled,
  Selected,
  WithIcon,
  WithIconSelected,
  WithImage,
  WithoutDescription,
};
