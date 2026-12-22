import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { TextArea } from "./TextArea";

const meta = {
  title: "Atoms/TextArea",
  component: TextArea,
  args: {
    placeholder: "Write a note",
    accessibilityLabel: "Notes",
    onChangeText: action("onChangeText"),
    onFocus: action("onFocus"),
    onBlur: action("onBlur"),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value ?? args.defaultValue ?? "");
    const [edits, setEdits] = useState(0);
    const [lastEvent, setLastEvent] = useState("Ready");
    return (
      <View className="gap-space-4 w-full">
        <TextArea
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
        />
        <Text className="text-semantic-fg-base font-sans">
          Value: {value || "(empty)"}
        </Text>
        <Text className="text-semantic-fg-base font-sans">Edits: {edits}</Text>
        <Text className="text-semantic-fg-base font-sans">{lastEvent}</Text>
      </View>
    );
  },
} satisfies Meta<typeof TextArea>;

type Story = StoryObj<typeof meta>;
const Empty: Story = {};
// Hover is a runtime pointer state; hover the field in a pointer-enabled preview.
const Focused: Story = { args: { autoFocus: true } };
const Filled: Story = { args: { defaultValue: "This is a note" } };
const Error: Story = { args: { isInvalid: true } };
const Disabled: Story = { args: { isDisabled: true } };
const DisabledFilled: Story = {
  args: { isDisabled: true, defaultValue: "This note cannot be edited." },
};
const WithGuidance: Story = {
  args: {
    label: "Event notes",
    accessibilityLabel: "Event notes",
    helperText: "Include arrival instructions or accessibility requests.",
  },
};
const ValidationError: Story = {
  args: {
    label: "Event notes",
    accessibilityLabel: "Event notes",
    error: "Add a note before continuing.",
  },
};
const Multiline: Story = {
  args: {
    defaultValue:
      "Doors open at 7 PM.\nThe opening band starts at 8 PM.\nBring your ticket and photo ID.",
  },
};
const AutoGrow: Story = {
  args: {
    autoGrow: true,
    maxHeight: 224,
    helperText:
      "The field grows with your note, then scrolls after 224 points.",
    defaultValue:
      "First band: 8 PM\nSecond band: 9 PM\nHeadliner: 10 PM\nLast entry: 11 PM\nDoors close: Midnight",
  },
};
const LongContent: Story = {
  args: {
    defaultValue: Array.from(
      { length: 12 },
      (_, index) => `Line ${index + 1}: Details for the event.`,
    ).join("\n"),
  },
};
const LengthLimit: Story = {
  args: {
    maxLength: 40,
    label: "Short note",
    accessibilityLabel: "Short note",
    helperText: "Up to 40 characters.",
  },
};

export default meta;
export {
  Empty,
  Focused,
  Filled,
  Error,
  Disabled,
  DisabledFilled,
  WithGuidance,
  ValidationError,
  Multiline,
  AutoGrow,
  LongContent,
  LengthLimit,
};
