import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";
import { z } from "zod/v4";

import { useAppForm } from "../hooks/formHook";
import { IconOutlineMarkerPin } from "../icons/outline/mapsTravel/IconOutlineMarkerPin";
import { Button } from "./Button";
import { TextField } from "./TextField";

interface FormExampleProps {
  onSubmit: (value: { email: string }) => void;
}

const meta = {
  title: "Atoms/TextField",
  component: TextField,
  args: { label: "Email", placeholder: "you@example.com" },
  argTypes: {
    variant: { control: "select", options: ["standard", "floating"] },
  },
  decorators: [
    (Story) => (
      <div className="w-[361px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TextField>;

type Story = StoryObj<typeof meta>;

const schemaExample = z.object({ email: z.email("Enter a valid email") });
const submitExample = fn();

function ControlledTextField(props: Parameters<typeof TextField>[0]) {
  const [value, setValue] = useState("");

  return (
    <TextField
      {...props}
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}

function FormExample({ onSubmit }: FormExampleProps) {
  const form = useAppForm({
    defaultValues: { email: "" },
    validators: { onSubmit: schemaExample },
    onSubmit: ({ value }) => onSubmit(value),
  });

  return (
    <form
      noValidate
      className="gap-space-4 flex flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
    >
      <form.AppField name="email">
        {(field) => (
          <field.TextField
            label="Email"
            type="email"
            value={field.state.value}
            onChange={(event) => field.handleChange(event.target.value)}
            onBlur={field.handleBlur}
            errorMessage={field.state.meta.errors[0]?.message}
          />
        )}
      </form.AppField>
      <Button type="submit" hierarchy="primary" size="fullWidth">
        Sign up
      </Button>
    </form>
  );
}

const Default: Story = {
  render: (args) => <ControlledTextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Email" });
    await userEvent.type(input, "ana@example.com");
    await expect(input).toHaveValue("ana@example.com");
  },
};

const Floating: Story = {
  args: { variant: "floating", placeholder: undefined },
  render: (args) => <ControlledTextField {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Email" });
    await userEvent.type(input, "ana");
    await expect(input).toHaveValue("ana");
  },
};

const WithIcons: Story = {
  args: {
    label: "Location",
    placeholder: "Search location",
    leadingIcon: <IconOutlineMarkerPin />,
  },
};

const HelperText: Story = {
  args: { helperText: "We send your updates here." },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("textbox", { name: "Email" }),
    ).toHaveAccessibleDescription("We send your updates here.");
  },
};

const Invalid: Story = {
  args: { defaultValue: "ana@", errorMessage: "Enter a valid email" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Email" });
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(input).toHaveAccessibleDescription("Enter a valid email");
  },
};

const Disabled: Story = {
  args: { disabled: true, defaultValue: "ana@example.com" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("textbox", { name: "Email" })).toBeDisabled();
  },
};

const Password: Story = {
  args: { label: "Password", type: "password", placeholder: undefined },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("Password");
    await expect(input).toHaveAttribute("type", "password");
    await userEvent.click(
      canvas.getByRole("button", { name: "Show password" }),
    );
    await expect(input).toHaveAttribute("type", "text");
    await expect(
      canvas.getByRole("button", { name: "Hide password" }),
    ).toBeVisible();
  },
};

const WithAppForm: Story = {
  render: () => <FormExample onSubmit={submitExample} />,
  play: async ({ canvasElement }) => {
    submitExample.mockClear();
    const canvas = within(canvasElement);
    const input = canvas.getByRole("textbox", { name: "Email" });
    await userEvent.type(input, "ana@");
    await userEvent.click(canvas.getByRole("button", { name: "Sign up" }));
    await expect(await canvas.findByText("Enter a valid email")).toBeVisible();
    await expect(input).toHaveAttribute("aria-invalid", "true");
    await expect(submitExample).not.toHaveBeenCalled();

    await userEvent.type(input, "example.com");
    await userEvent.click(canvas.getByRole("button", { name: "Sign up" }));
    await expect(submitExample).toHaveBeenCalledWith({
      email: "ana@example.com",
    });
  },
};

export default meta;
export {
  Default,
  Disabled,
  Floating,
  HelperText,
  Invalid,
  Password,
  WithAppForm,
  WithIcons,
};
