import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { IconOutlineBell } from "../icons/outline/alerts/IconOutlineBell";
import { IconOutlineChevronRight } from "../icons/outline/arrows/IconOutlineChevronRight";
import { List } from "./List";

const meta = {
  title: "Atoms/List",
  component: List,
  args: { label: "Home address", caption: "12 Rose Street" },
  argTypes: {
    variant: { control: "select", options: ["hasPadding", "card"] },
  },
  decorators: [
    (Story) => (
      <div className="bg-semantic-bg-canvas p-space-4 w-[400px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof List>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const LabelOnly: Story = { args: { caption: undefined } };

const WithIcon: Story = {
  args: {
    label: "Notifications",
    caption: "Push and email",
    leading: <IconOutlineBell />,
    trailing: <IconOutlineChevronRight aria-hidden />,
  },
};

const WithAvatarImage: Story = {
  args: {
    label: "Nora Diaz",
    caption: "Owner",
    leading: (
      <span className="bg-semantic-bg-muted size-size-md rounded-full" />
    ),
    trailing: "2 reports",
  },
};

const Card: Story = {
  args: { variant: "card", trailing: <IconOutlineChevronRight aria-hidden /> },
};

const WithDivider: Story = {
  render: (args) => (
    <div className="bg-semantic-bg-surface rounded-md">
      <List {...args} hasDivider />
      <List {...args} label="Billing address" caption="4 Oak Lane" />
    </div>
  ),
};

const AsButton: Story = {
  args: {
    asChild: true,
    variant: "card",
    trailing: <IconOutlineChevronRight aria-hidden />,
    onClick: fn(),
    children: <button type="button" />,
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Home address 12 Rose Street" }),
    );
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

const AsLink: Story = {
  args: {
    asChild: true,
    trailing: <IconOutlineChevronRight aria-hidden />,
    children: <a href="#address" />,
  },
};

export default meta;
export {
  AsButton,
  AsLink,
  Card,
  Default,
  LabelOnly,
  WithAvatarImage,
  WithDivider,
  WithIcon,
};
