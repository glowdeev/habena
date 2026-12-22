import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { SegmentedControl } from "./SegmentedControl";

const options = [
  { value: "all", label: "All" },
  { value: "projects", label: "Projects" },
  { value: "tasks", label: "Tasks" },
];

const meta = {
  title: "Atoms/SegmentedControl",
  component: SegmentedControl,
  args: {
    options,
    value: "all",
    onValueChange: fn(),
    "aria-label": "Feed filter",
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <div className="w-[360px]">
        <SegmentedControl
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            args.onValueChange?.(next);
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof SegmentedControl>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const TwoSegments: Story = {
  args: { options: options.slice(0, 2) },
};

const DisabledSegment: Story = {
  args: {
    options: [
      { value: "all", label: "All" },
      { value: "projects", label: "Projects" },
      { value: "tasks", label: "Tasks", disabled: true },
    ],
  },
};

const PicksSegment: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("tablist", { name: "Feed filter" }),
    ).toBeVisible();

    await userEvent.click(canvas.getByRole("tab", { name: "Tasks" }));
    await expect(canvas.getByRole("tab", { name: "Tasks" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(args.onValueChange).toHaveBeenLastCalledWith("tasks");

    await userEvent.keyboard("{ArrowLeft}");
    await expect(args.onValueChange).toHaveBeenLastCalledWith("projects");
  },
};

export default meta;
export { Default, DisabledSegment, PicksSegment, TwoSegments };
