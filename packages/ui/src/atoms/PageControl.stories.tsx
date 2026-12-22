import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { PageControl } from "./PageControl";

const meta = {
  title: "Atoms/PageControl",
  component: PageControl,
  args: { count: 5, index: 0, "aria-label": "Project photos" },
  argTypes: { type: { control: "select", options: ["dot", "bar"] } },
  // The "for Background" sets sit on a photo, so the stories use a dark backdrop.
  decorators: [
    (Story) => (
      <div className="bg-semantic-bg-contrast p-space-4 inline-flex rounded-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PageControl>;

type Story = StoryObj<typeof meta>;

const Dot: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("img", { name: "Project photos, Page 1 of 5" }),
    ).toBeVisible();
  },
};

const Bar: Story = { args: { type: "bar", index: 2 } };

const Interactive: Story = {
  args: { onIndexChange: fn() },
  render: function Render(args) {
    const [index, setIndex] = useState(args.index);
    return (
      <PageControl
        {...args}
        index={index}
        onIndexChange={(next) => {
          setIndex(next);
          args.onIndexChange?.(next);
        }}
      />
    );
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const third = canvas.getByRole("button", { name: "Page 3 of 5" });

    await userEvent.click(third);
    await expect(args.onIndexChange).toHaveBeenLastCalledWith(2);
    await expect(third).toHaveAttribute("aria-current", "true");
  },
};

export default meta;
export { Bar, Dot, Interactive };
