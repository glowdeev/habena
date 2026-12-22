import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { PinInput } from "./PinInput";

const meta = {
  title: "Atoms/PinInput",
  component: PinInput,
  args: {
    label: "Verification code",
    onChange: fn(),
    onComplete: fn(),
  },
} satisfies Meta<typeof PinInput>;

type Story = StoryObj<typeof meta>;

function ControlledPinInput(props: Parameters<typeof PinInput>[0]) {
  const [value, setValue] = useState(props.value ?? "");

  return (
    <PinInput
      {...props}
      value={value}
      onChange={(next) => {
        setValue(next);
        props.onChange?.(next);
      }}
    />
  );
}

const Default: Story = {
  render: (args) => <ControlledPinInput {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByLabelText("Verification code, digit 1 of 4");
    const second = canvas.getByLabelText("Verification code, digit 2 of 4");
    await userEvent.click(first);
    await userEvent.keyboard("12");
    await expect(args.onChange).toHaveBeenLastCalledWith("12");
    await expect(
      canvas.getByLabelText("Verification code, digit 3 of 4"),
    ).toHaveFocus();
    await userEvent.keyboard("{Backspace}");
    await expect(args.onChange).toHaveBeenLastCalledWith("1");
    await expect(second).toHaveFocus();
    await userEvent.keyboard("34");
    await userEvent.keyboard("5");
    await expect(args.onComplete).toHaveBeenCalledWith("1345");
  },
};

const Paste: Story = {
  args: { mask: false },
  render: (args) => <ControlledPinInput {...args} />,
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      canvas.getByLabelText("Verification code, digit 1 of 4"),
    );
    await userEvent.paste("9 8-7 6");
    await expect(args.onComplete).toHaveBeenCalledWith("9876");
    await expect(
      canvas.getByLabelText("Verification code, digit 4 of 4"),
    ).toHaveValue("6");
  },
};

const Filled: Story = { args: { value: "1234" } };

const SixDigits: Story = { args: { length: 6, mask: false, value: "12" } };

const Invalid: Story = {
  args: { value: "1234", errorMessage: "That code is not right" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "That code is not right",
    );
    await expect(
      canvas.getByLabelText("Verification code, digit 1 of 4"),
    ).toHaveAttribute("aria-invalid", "true");
  },
};

const Disabled: Story = {
  args: { value: "12", disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByLabelText("Verification code, digit 1 of 4"),
    ).toBeDisabled();
  },
};

function EnableLaterPinInput(props: Parameters<typeof PinInput>[0]) {
  const [disabled, setDisabled] = useState(true);

  return (
    <div className="flex flex-col items-center gap-4">
      <ControlledPinInput {...props} disabled={disabled} />
      <button type="button" onClick={() => setDisabled((value) => !value)}>
        Toggle disabled
      </button>
    </div>
  );
}

const AutoFocusAfterEnabled: Story = {
  args: { autoFocus: true },
  render: (args) => <EnableLaterPinInput {...args} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByLabelText("Verification code, digit 1 of 4");
    const toggle = canvas.getByRole("button", { name: "Toggle disabled" });
    await expect(first).toBeDisabled();
    await userEvent.click(toggle);
    await expect(first).toHaveFocus();
    // A later enable (after a submit) does not take focus again.
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    await expect(toggle).toHaveFocus();
  },
};

export default meta;
export {
  AutoFocusAfterEnabled,
  Default,
  Disabled,
  Filled,
  Invalid,
  Paste,
  SixDigits,
};
