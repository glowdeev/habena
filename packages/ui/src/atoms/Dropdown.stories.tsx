import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { Button } from "./Button";
import { Dropdown } from "./Dropdown";

const options = [
  { value: "es", label: "Spanish" },
  { value: "en", label: "English" },
  { value: "pt", label: "Portuguese", disabled: true },
];

const meta = {
  title: "Atoms/Dropdown",
  component: Dropdown,
  args: {
    options,
    label: "Language",
    placeholder: "Select a language",
    onValueChange: fn(),
  },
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
} satisfies Meta<typeof Dropdown>;

type Story = StoryObj<typeof meta>;

function ControlledDropdown(props: Parameters<typeof Dropdown>[0]) {
  const [value, setValue] = useState<string | null>(props.value ?? null);

  return (
    <Dropdown
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        props.onValueChange(next);
      }}
    />
  );
}

const Default: Story = {
  render: (args) => <ControlledDropdown {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole("combobox", { name: "Language" });
    await userEvent.click(trigger);
    await userEvent.click(await body.findByRole("option", { name: "English" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("en");
    await expect(trigger).toHaveTextContent("English");
  },
};

const Floating: Story = {
  args: { variant: "floating", value: "es" },
  render: (args) => <ControlledDropdown {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Language" }),
    ).toHaveTextContent("Spanish");
  },
};

const FloatingEmpty: Story = { args: { variant: "floating" } };

const Invalid: Story = {
  args: { errorMessage: "Choose a language" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("combobox", { name: "Language" });
    await expect(trigger).toHaveAttribute("aria-invalid", "true");
    await expect(trigger).toHaveAccessibleDescription("Choose a language");
  },
};

const Disabled: Story = {
  args: { disabled: true, value: "es" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole("combobox", { name: "Language" }),
    ).toBeDisabled();
  },
};

const Empty: Story = { args: { options: [] } };

function SavedValueBeforeOptions(props: Parameters<typeof Dropdown>[0]) {
  const [value, setValue] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Radix only reports "" through its hidden native select, which it renders inside a form.
  return (
    <form className="gap-space-3 flex flex-col">
      <Dropdown
        {...props}
        name="language"
        options={loaded ? props.options : []}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          props.onValueChange(next);
        }}
      />
      <Button type="button" onClick={() => setValue("es")}>
        Load saved value
      </Button>
      <Button type="button" onClick={() => setLoaded(true)}>
        Load options
      </Button>
    </form>
  );
}

const SavedValueKept: Story = {
  render: (args) => <SavedValueBeforeOptions {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByRole("button", { name: "Load saved value" }),
    );
    await userEvent.click(canvas.getByRole("button", { name: "Load options" }));
    await expect(
      canvas.getByRole("combobox", { name: "Language" }),
    ).toHaveTextContent("Spanish");
    await expect(args.onValueChange).not.toHaveBeenCalled();
  },
};

export default meta;
export {
  Default,
  Disabled,
  Empty,
  Floating,
  FloatingEmpty,
  Invalid,
  SavedValueKept,
};
