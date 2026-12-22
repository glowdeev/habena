import type { Meta, StoryObj } from "@storybook/react-vite";

import { Skeleton } from "./Skeleton";

const meta = {
  title: "Atoms/Skeleton",
  component: Skeleton,
  args: { type: "rectangles", size: "display" },
  decorators: [
    (Story) => (
      <div className="w-[320px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Skeleton>;

// The union props defeat StoryObj<typeof meta>, so stories type against the component.
type Story = StoryObj<typeof Skeleton>;

const Default: Story = {};

const Rectangles: Story = {
  render: () => (
    <div className="gap-space-3 flex flex-col">
      <Skeleton size="display" />
      <Skeleton size="heading" />
      <Skeleton size="body" />
      <Skeleton size="fullWidthButton" />
      <Skeleton size="regularButton" />
    </div>
  ),
};

const Image: Story = {
  render: () => (
    <div className="gap-space-3 grid grid-cols-3">
      <Skeleton type="image" size="1:1" />
      <Skeleton type="image" size="4:5" />
      <Skeleton type="image" size="16:9" />
    </div>
  ),
};

const Circle: Story = {
  render: () => (
    <div className="gap-space-3 flex items-center">
      {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((size) => (
        <Skeleton key={size} type="circle" size={size} />
      ))}
    </div>
  ),
};

export default meta;
export { Circle, Default, Image, Rectangles };
