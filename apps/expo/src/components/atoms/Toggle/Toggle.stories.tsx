import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { Toggle } from "./Toggle";

const meta = {
  title: "Atoms/Toggle",
  component: Toggle,
  args: {
    accessibilityLabel: "Event notifications",
    isChecked: false,
    onValueChange: action("onValueChange"),
  },
  render: function Render(args) {
    const [isChecked, setIsChecked] = useState(args.isChecked ?? false);
    const [changes, setChanges] = useState(0);
    return (
      <View className="gap-space-4">
        <Toggle
          {...args}
          isChecked={isChecked}
          onValueChange={(next) => {
            setIsChecked(next);
            setChanges((count) => count + 1);
            args.onValueChange?.(next);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Notifications: {isChecked ? "On" : "Off"}; changes: {changes}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Toggle>;
type Story = StoryObj<typeof meta>;

const MediumOff: Story = {};
const MediumOn: Story = { args: { isChecked: true } };
const MediumDisabled: Story = { args: { isDisabled: true } };
const MediumDisabledOn: Story = { args: { isDisabled: true, isChecked: true } };
const MediumSkeleton: Story = { args: { isSkeleton: true } };
const LargeOff: Story = { args: { size: "large" } };
const LargeOn: Story = {
  args: { size: "large", isChecked: true },
};
const LargeDisabled: Story = {
  args: { size: "large", isDisabled: true },
};
const LargeDisabledOn: Story = {
  args: { size: "large", isDisabled: true, isChecked: true },
};
const LargeSkeleton: Story = {
  args: { size: "large", isSkeleton: true },
};
const Sizes: Story = {
  render: function Render(args) {
    const [isChecked, setIsChecked] = useState(false);
    return (
      <View className="gap-space-6">
        <Text className="text-semantic-fg-base font-sans">
          Hover, press, or focus with a keyboard to see the interaction states.
        </Text>
        <Toggle
          {...args}
          accessibilityLabel="Medium notifications"
          isChecked={isChecked}
          onValueChange={setIsChecked}
        />
        <Toggle
          {...args}
          accessibilityLabel="Large notifications"
          size="large"
          isChecked={isChecked}
          onValueChange={setIsChecked}
        />
      </View>
    );
  },
};

export default meta;
export {
  MediumOff,
  MediumOn,
  MediumDisabled,
  MediumDisabledOn,
  MediumSkeleton,
  LargeOff,
  LargeOn,
  LargeDisabled,
  LargeDisabledOn,
  LargeSkeleton,
  Sizes,
};
