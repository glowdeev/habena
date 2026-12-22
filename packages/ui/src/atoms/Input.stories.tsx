import type { Meta, StoryObj } from "@storybook/react-vite";

import { Input } from "./Input";

const meta = {
  title: "Atoms/Input",
  component: Input,
  args: { placeholder: "Search projects" },
} satisfies Meta<typeof Input>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const WithValue: Story = { args: { defaultValue: "Website redesign" } };

const Disabled: Story = { args: { disabled: true } };

const Invalid: Story = { args: { "aria-invalid": true, defaultValue: "" } };

const Password: Story = { args: { type: "password", defaultValue: "hunter2" } };

export default meta;
export { Default, Disabled, Invalid, Password, WithValue };
