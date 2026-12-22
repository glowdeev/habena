import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { Checkbox } from "./Checkbox";

const meta = {
  title: "Atoms/Checkbox",
  component: Checkbox,
  args: {
    accessibilityLabel: "Accept terms",
    isChecked: false,
    onCheckedChange: action("onCheckedChange"),
  },
  render: function Render(args) {
    const [isChecked, setIsChecked] = useState(args.isChecked ?? false);
    const [isIndeterminate, setIsIndeterminate] = useState(
      args.isIndeterminate ?? false,
    );

    return (
      <View className="gap-space-3 flex-row items-center">
        <Checkbox
          {...args}
          isChecked={isChecked}
          isIndeterminate={isIndeterminate}
          onCheckedChange={(next) => {
            setIsChecked(next);
            setIsIndeterminate(false);
            args.onCheckedChange?.(next);
          }}
        />
        <Text className="text-semantic-fg-base text-typography-font-size-md font-sans">
          {args.accessibilityLabel}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Checkbox>;

type Story = StoryObj<typeof meta>;

const Unchecked: Story = {};
const Checked: Story = { args: { isChecked: true } };
const Indeterminate: Story = { args: { isIndeterminate: true } };
const Invalid: Story = { args: { isInvalid: true } };
const InvalidChecked: Story = { args: { isInvalid: true, isChecked: true } };
const InvalidIndeterminate: Story = {
  args: { isInvalid: true, isIndeterminate: true },
};
const Disabled: Story = { args: { isDisabled: true } };
const DisabledChecked: Story = { args: { isDisabled: true, isChecked: true } };
const DisabledIndeterminate: Story = {
  args: { isDisabled: true, isIndeterminate: true },
};
const Skeleton: Story = { args: { isSkeleton: true } };
const InteractionStates: Story = {
  render: (args) => (
    <View className="gap-space-4">
      <Text className="text-semantic-fg-base font-sans">
        Hover, press, or focus with a keyboard to see the interaction states.
      </Text>
      <View className="gap-space-6 flex-row">
        <Checkbox {...args} accessibilityLabel="Unchecked" />
        <Checkbox {...args} accessibilityLabel="Checked" isChecked />
        <Checkbox
          {...args}
          accessibilityLabel="Indeterminate"
          isIndeterminate
        />
      </View>
    </View>
  ),
};

export default meta;
export {
  Unchecked,
  Checked,
  Indeterminate,
  Invalid,
  InvalidChecked,
  InvalidIndeterminate,
  Disabled,
  DisabledChecked,
  DisabledIndeterminate,
  Skeleton,
  InteractionStates,
};
