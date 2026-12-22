import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { TextField } from "./TextField";

const meta = {
  title: "Atoms/TextField",
  component: TextField,
  args: {
    placeholder: "Placeholder text",
    onChangeText: action("onChangeText"),
    onFocus: action("onFocus"),
    onBlur: action("onBlur"),
    onSubmitEditing: action("onSubmitEditing"),
  },
  argTypes: {
    variant: { control: "select", options: ["standard", "floating"] },
    leadingIcon: { control: "select", options: ["none", "icon"] },
    trailingIcon: { control: "select", options: ["none", "icon"] },
    isInvalid: { control: "boolean" },
    isDisabled: { control: "boolean" },
    isSkeleton: { control: "boolean" },
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value ?? args.defaultValue ?? "");
    const [edits, setEdits] = useState(0);
    const [actions, setActions] = useState(0);
    const [lastEvent, setLastEvent] = useState("Ready");
    return (
      <View className="gap-space-4 w-full">
        <TextField
          {...args}
          value={value}
          onChangeText={(next) => {
            setValue(next);
            setEdits((count) => count + 1);
            args.onChangeText?.(next);
          }}
          onFocus={(event) => {
            setLastEvent("Focused");
            args.onFocus?.(event);
          }}
          onBlur={(event) => {
            setLastEvent("Blurred");
            args.onBlur?.(event);
          }}
          onSubmitEditing={(event) => {
            setLastEvent(`Submitted: ${event.nativeEvent.text}`);
            args.onSubmitEditing?.(event);
          }}
          onTrailingPress={
            args.onTrailingPress
              ? () => {
                  setActions((count) => count + 1);
                  args.onTrailingPress?.();
                }
              : undefined
          }
        />
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          Value: {value || "(empty)"}
        </Text>
        <Text className="text-semantic-fg-base font-sans">
          Edits: {edits}; Actions: {actions}
        </Text>
        <Text className="text-semantic-fg-base font-sans">{lastEvent}</Text>
      </View>
    );
  },
} satisfies Meta<typeof TextField>;

type Story = StoryObj<typeof meta>;

// Hover and focus are runtime states; hover or tap a field to see them.

const Standard: Story = {};
const Filled: Story = { args: { defaultValue: "Text you just entered" } };
const Invalid: Story = { args: { isInvalid: true } };
const Disabled: Story = {
  args: {
    isDisabled: true,
    leadingIcon: "icon",
    placeholder: "Search location",
  },
};
const Skeleton: Story = {
  args: { isSkeleton: true, leadingIcon: "icon", trailingIcon: "icon" },
};
const LeadingIcon: Story = {
  args: { leadingIcon: "icon", placeholder: "Search location" },
};
const TrailingIcon: Story = {
  args: { trailingIcon: "icon", defaultValue: "Website redesign" },
};
const LeadingAndTrailingIcons: Story = {
  args: {
    leadingIcon: "icon",
    trailingIcon: "icon",
    placeholder: "Search location",
    trailingLabel: "Choose location",
    onTrailingPress: action("onTrailingPress"),
  },
};
const InvalidWithIcons: Story = {
  args: { isInvalid: true, leadingIcon: "icon", trailingIcon: "icon" },
};
const FloatingLabel: Story = {
  args: { variant: "floating", label: "Location" },
};
const FloatingExample: Story = {
  args: {
    variant: "floating",
    label: "Code",
    placeholder: "Code, for example AB-1234",
    showPlaceholderWhenEmpty: true,
  },
};
const FloatingFilled: Story = {
  args: {
    variant: "floating",
    label: "Project name",
    defaultValue: "Website redesign",
  },
};
const FloatingInvalid: Story = {
  args: {
    variant: "floating",
    label: "Text Label",
    defaultValue: "Text you just entered",
    trailingIcon: "icon",
    isInvalid: true,
    error: "Enter a valid value",
  },
};
const FloatingDisabled: Story = {
  args: {
    variant: "floating",
    label: "Location",
    leadingIcon: "icon",
    trailingIcon: "icon",
    isDisabled: true,
  },
};
const FloatingSkeleton: Story = {
  args: { variant: "floating", label: "Location", isSkeleton: true },
};
const FloatingLeadingIcon: Story = {
  args: {
    variant: "floating",
    label: "Location",
    defaultValue: "Lima, Peru",
    leadingIcon: "icon",
  },
};
const FloatingTrailingIcon: Story = {
  args: {
    variant: "floating",
    label: "Text Label",
    defaultValue: "Text you just entered",
    trailingIcon: "icon",
  },
};
const FloatingBothIcons: Story = {
  args: {
    variant: "floating",
    label: "Location",
    defaultValue: "Location of your choice",
    leadingIcon: "icon",
    trailingIcon: "icon",
    trailingLabel: "Choose location",
    onTrailingPress: action("onTrailingPress"),
  },
};
const HelperText: Story = {
  args: {
    label: "Event name",
    placeholder: "Name your event",
    helperText: "Choose a name your audience will recognize.",
  },
};
const ErrorMessage: Story = {
  args: {
    label: "Email",
    isInvalid: true,
    error: "Enter a valid email address",
    defaultValue: "invalid-email",
  },
};
const Password: Story = {
  args: {
    label: "Password",
    placeholder: "Enter your password",
    password: true,
    defaultValue: "Secret passphrase",
  },
};
const PasswordDisabled: Story = {
  args: { ...Password.args, isDisabled: true },
};
const PasswordInvalid: Story = {
  args: {
    ...Password.args,
    isInvalid: true,
    error: "Use at least eight characters.",
    defaultValue: "short",
  },
};
const LongValue: Story = {
  args: {
    variant: "floating",
    label: "Full venue location and address",
    accessibilityLabel: "Venue address",
    defaultValue:
      "A very long venue address that scrolls within the single-line input",
    leadingIcon: "icon",
    trailingIcon: "icon",
  },
};

export default meta;
export {
  Standard,
  Filled,
  Invalid,
  Disabled,
  Skeleton,
  LeadingIcon,
  TrailingIcon,
  LeadingAndTrailingIcons,
  InvalidWithIcons,
  FloatingLabel,
  FloatingExample,
  FloatingFilled,
  FloatingInvalid,
  FloatingDisabled,
  FloatingSkeleton,
  FloatingLeadingIcon,
  FloatingTrailingIcon,
  FloatingBothIcons,
  HelperText,
  ErrorMessage,
  Password,
  PasswordDisabled,
  PasswordInvalid,
  LongValue,
};
