import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { Dropdown } from "./Dropdown";

const meta = {
  title: "Atoms/Dropdown",
  component: Dropdown,
  args: {
    label: "Your selection",
    value: null,
    options: [
      { value: "option-1", label: "Option 1" },
      { value: "option-2", label: "Option 2" },
      { value: "option-3", label: "Option 3" },
    ],
    onValueChange: action("onValueChange"),
    onDismiss: action("onDismiss"),
    onOpenChange: action("onOpenChange"),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value ?? null);
    const [changes, setChanges] = useState(0);
    const [lastAction, setLastAction] = useState("Ready");
    return (
      <View className="gap-space-4 w-full">
        <Dropdown
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setChanges((count) => count + 1);
            setLastAction(`Selected: ${next}`);
            args.onValueChange(next);
          }}
          onOpenChange={(next) => {
            if (next) setLastAction("Options opened");
            args.onOpenChange?.(next);
          }}
          onDismiss={(reason) => {
            setLastAction(`Dismissed: ${reason}`);
            args.onDismiss?.(reason);
          }}
        />
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          Value: {value ?? "(empty)"}
        </Text>
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          Changes: {changes}
        </Text>
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          {lastAction}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Dropdown>;

type Story = StoryObj<typeof meta>;

// Hover and Focus are runtime states: hover with a pointer or open the list to see them.
const Standard: Story = {};
const StandardFilled: Story = { args: { value: "option-1" } };
const StandardInvalid: Story = {
  args: { isInvalid: true, error: "Select a ticket type to continue" },
};
const StandardDisabled: Story = { args: { isDisabled: true } };
const StandardSkeleton: Story = { args: { isSkeleton: true } };
const FloatingLabel: Story = {
  args: { variant: "floating-label" },
};
const FloatingLabelFilled: Story = {
  args: { variant: "floating-label", value: "option-1" },
};
const FloatingLabelInvalid: Story = {
  args: {
    variant: "floating-label",
    isInvalid: true,
    error: "Select a ticket type to continue",
  },
};
const FloatingLabelDisabled: Story = {
  args: { variant: "floating-label", isDisabled: true },
};
const FloatingLabelDisabledFilled: Story = {
  args: { variant: "floating-label", isDisabled: true, value: "option-1" },
};
const FloatingLabelSkeleton: Story = {
  args: { variant: "floating-label", isSkeleton: true },
};
const DisabledOption: Story = {
  args: {
    options: [
      { value: "general", label: "General admission" },
      { value: "backstage", label: "Backstage (sold out)", disabled: true },
      { value: "vip", label: "VIP" },
    ],
  },
};
const LongOptions: Story = {
  args: {
    label: "Choose a performance",
    options: Array.from({ length: 30 }, (_, index) => ({
      value: `performance-${index + 1}`,
      label: `Performance ${index + 1}: Rock festival at the main stage`,
    })),
  },
};
const EmptyOptions: Story = {
  args: { options: [], emptyLabel: "No tickets available" },
};
const LongSelection: Story = {
  args: {
    label: "Ticket type for the full weekend",
    variant: "floating-label",
    value: "weekend",
    options: [
      {
        value: "weekend",
        label:
          "Full weekend admission with access to every main-stage performance",
      },
      { value: "day", label: "Day pass" },
    ],
  },
};

export default meta;
export {
  Standard,
  StandardFilled,
  StandardInvalid,
  StandardDisabled,
  StandardSkeleton,
  FloatingLabel,
  FloatingLabelFilled,
  FloatingLabelInvalid,
  FloatingLabelDisabled,
  FloatingLabelDisabledFilled,
  FloatingLabelSkeleton,
  DisabledOption,
  LongOptions,
  EmptyOptions,
  LongSelection,
};
