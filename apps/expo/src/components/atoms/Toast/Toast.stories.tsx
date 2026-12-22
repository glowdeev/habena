import type { Meta, StoryObj } from "@storybook/react-native";
import { action } from "storybook/actions";

import { Toast } from "./Toast";

type Story = StoryObj<typeof meta>;

const meta = {
  title: "Atoms/Toast",
  component: Toast,
  args: {
    title: "Payment failed",
    message: "Check your card details and try again.",
    onDismiss: action("onDismiss"),
  },
} satisfies Meta<typeof Toast>;

const Error: Story = { args: { variant: "error" } };
const ErrorWithoutTitle: Story = {
  args: { variant: "error", title: undefined },
};
const Success: Story = {
  args: {
    variant: "success",
    title: "Project saved",
    message: "Project saved.",
  },
};
const SuccessWithoutTitle: Story = {
  args: { variant: "success", title: undefined, message: "Project saved." },
};
const Warning: Story = {
  args: {
    variant: "warning",
    title: "Connection is slow",
    message: "Some images may take longer to load.",
  },
};
const WarningWithoutTitle: Story = {
  args: {
    variant: "warning",
    title: undefined,
    message: "Some images may take longer to load.",
  },
};
const Info: Story = {
  args: {
    variant: "info",
    title: "Update available",
    message: "A new version of this project is available.",
  },
};
const InfoWithoutTitle: Story = {
  args: {
    variant: "info",
    title: undefined,
    message: "A new version of this project is available.",
  },
};

export default meta;
export {
  Error,
  ErrorWithoutTitle,
  Success,
  SuccessWithoutTitle,
  Warning,
  WarningWithoutTitle,
  Info,
  InfoWithoutTitle,
};
