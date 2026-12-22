import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { RadioButton } from "./RadioButton";

const meta = {
  title: "Atoms/RadioButton",
  component: RadioButton,
  args: {
    accessibilityLabel: "VIP ticket",
    isChecked: false,
    onSelect: action("onSelect"),
  },
  render: function Render(args) {
    const [requests, setRequests] = useState(0);
    return (
      <View className="gap-space-4">
        <RadioButton
          {...args}
          onSelect={() => {
            setRequests((count) => count + 1);
            args.onSelect?.();
          }}
        />
        <Text className="text-semantic-fg-base font-sans">
          Selection requests: {requests}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof RadioButton>;
type Story = StoryObj<typeof meta>;

const Default: Story = {};
const Checked: Story = { args: { isChecked: true } };
const Disabled: Story = { args: { isDisabled: true } };
const DisabledChecked: Story = { args: { isDisabled: true, isChecked: true } };
const Invalid: Story = { args: { isInvalid: true } };
const InvalidChecked: Story = { args: { isInvalid: true, isChecked: true } };
const Skeleton: Story = { args: { isSkeleton: true } };
const Selection: Story = {
  render: function Render() {
    const [selected, setSelected] = useState("General admission");
    return (
      <View className="gap-space-6" accessibilityRole="radiogroup">
        {["General admission", "VIP", "Sold out"].map((label) => (
          <View key={label} className="gap-space-3 flex-row items-center">
            <RadioButton
              accessibilityLabel={label}
              isChecked={selected === label}
              isDisabled={label === "Sold out"}
              onSelect={() => setSelected(label)}
            />
            <Text className="text-semantic-fg-base font-sans">{label}</Text>
          </View>
        ))}
        <Text className="text-semantic-fg-muted font-sans">
          Hover, press, or focus with a keyboard to see the interaction states.
        </Text>
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Selected: {selected}
        </Text>
      </View>
    );
  },
};

export default meta;
export {
  Default,
  Checked,
  Disabled,
  DisabledChecked,
  Invalid,
  InvalidChecked,
  Skeleton,
  Selection,
};
