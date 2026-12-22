import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";

import { Avatar } from "./Avatar";

const photo =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><rect width='80' height='80' fill='%23ffaea3'/><circle cx='40' cy='32' r='14' fill='%23b62e2b'/><rect x='16' y='52' width='48' height='28' rx='14' fill='%23b62e2b'/></svg>";

const meta = {
  title: "Atoms/Avatar",
  component: Avatar,
  args: { name: "Nora Diaz", size: "md" },
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg", "xl", "2xl"],
    },
    fallback: { control: "select", options: ["initial", "icon"] },
  },
} satisfies Meta<typeof Avatar>;

type Story = StoryObj<typeof meta>;

const Initial: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("img", { name: "Nora Diaz" }),
    ).toBeInTheDocument();
  },
};

const Icon: Story = { args: { fallback: "icon" } };

const Image: Story = { args: { src: photo } };

const BrokenImage: Story = { args: { src: "/missing-avatar.png" } };

const Sizes: Story = {
  render: (args) => (
    <div className="gap-space-3 flex items-center">
      {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

const NoName: Story = { args: { name: undefined, fallback: "icon" } };

export default meta;
export { BrokenImage, Icon, Image, Initial, NoName, Sizes };
