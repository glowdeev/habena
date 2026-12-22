import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { DatePicker } from "./DatePicker";

const meta = {
  title: "Atoms/DatePicker",
  component: DatePicker,
  args: {
    value: new Date(2026, 5, 15),
    onChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[370px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DatePicker>;

type Story = StoryObj<typeof meta>;

function ControlledDatePicker(props: Parameters<typeof DatePicker>[0]) {
  const [value, setValue] = useState(props.value);

  return (
    <DatePicker
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        props.onChange(next);
      }}
    />
  );
}

const Default: Story = {
  render: (args) => <ControlledDatePicker {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("June 2026")).toBeVisible();
    await expect(
      canvas.getByRole("gridcell", { selected: true }),
    ).toHaveTextContent("15");
    await userEvent.click(
      canvas.getByRole("button", { name: "Saturday, June 20, 2026" }),
    );
    await expect(args.onChange).toHaveBeenCalledWith(new Date(2026, 5, 20));
  },
};

const Keyboard: Story = {
  render: (args) => <ControlledDatePicker {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Monday, June 15, 2026" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    await expect(
      canvas.getByRole("button", { name: "Monday, June 22, 2026" }),
    ).toHaveFocus();
    await userEvent.keyboard("{PageDown}");
    await expect(canvas.getByText("July 2026")).toBeVisible();
    await expect(
      canvas.getByRole("button", { name: "Wednesday, July 22, 2026" }),
    ).toHaveFocus();
  },
};

const MonthNavigation: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Next month" }));
    await expect(canvas.getByText("July 2026")).toBeVisible();
    await userEvent.click(
      canvas.getByRole("button", { name: "Previous month" }),
    );
    await expect(canvas.getByText("June 2026")).toBeVisible();
  },
};

const MinDate: Story = {
  args: { minDate: new Date(2026, 5, 15) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Sunday, June 14, 2026" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Previous month" }),
    ).toBeDisabled();
  },
};

const MaxDate: Story = {
  args: { maxDate: new Date(2026, 5, 20) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("button", { name: "Sunday, June 21, 2026" }),
    ).toBeDisabled();
    await expect(
      canvas.getByRole("button", { name: "Next month" }),
    ).toBeDisabled();
  },
};

const Empty: Story = {
  args: { value: null, initialMonth: new Date(2026, 1, 1) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("February 2026")).toBeVisible();
    await expect(
      canvas.queryByRole("gridcell", { selected: true }),
    ).not.toBeInTheDocument();
  },
};

export default meta;
export { Default, Empty, Keyboard, MaxDate, MinDate, MonthNavigation };
