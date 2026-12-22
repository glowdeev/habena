import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { SearchBar } from "./SearchBar";

const meta = {
  title: "Atoms/SearchBar",
  component: SearchBar,
  args: {
    value: "",
    onChange: fn(),
    onSubmit: fn(),
    placeholder: "Search projects and files",
  },
  argTypes: {
    appearance: { control: "select", options: ["header", "page"] },
  },
} satisfies Meta<typeof SearchBar>;

type Story = StoryObj<typeof meta>;

function ControlledSearchBar(props: Parameters<typeof SearchBar>[0]) {
  const [value, setValue] = useState(props.value);

  return (
    <SearchBar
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
  render: (args) => (
    <div className="w-[361px]">
      <ControlledSearchBar {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("searchbox", {
      name: "Search projects and files",
    });
    await userEvent.type(input, "report{Enter}");
    await expect(args.onSubmit).toHaveBeenCalledWith("report");
    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }));
    await expect(input).toHaveValue("");
    await expect(input).toHaveFocus();
  },
};

const Header: Story = {
  args: { appearance: "header" },
  render: (args) => (
    <div className="bg-semantic-accent-moderate p-space-4 w-[600px]">
      <ControlledSearchBar {...args} />
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("search")).toBeVisible();
    await userEvent.type(
      canvas.getByRole("searchbox", {
        name: "Search projects and files",
      }),
      "design",
    );
    await userEvent.click(
      canvas.getByRole("button", { name: "Submit search" }),
    );
    await expect(args.onSubmit).toHaveBeenCalledWith("design");
  },
};

const Filled: Story = {
  args: { value: "report" },
  render: (args) => (
    <div className="w-[361px]">
      <SearchBar {...args} />
    </div>
  ),
};

const Disabled: Story = {
  args: { disabled: true },
  render: (args) => (
    <div className="w-[361px]">
      <SearchBar {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("searchbox")).toBeDisabled();
  },
};

export default meta;
export { Default, Disabled, Filled, Header };
