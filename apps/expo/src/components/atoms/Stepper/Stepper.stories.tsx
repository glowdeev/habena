import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { Stepper } from "./Stepper";

const meta = {
  title: "Atoms/Stepper",
  component: Stepper,
  args: {
    accessibilityLabel: "Tickets",
    value: 1,
    min: 0,
    max: 10,
    onValueChange: action("onValueChange"),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [changes, setChanges] = useState(0);
    return (
      <View className="gap-space-4 items-center">
        <Stepper
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setChanges(changes + 1);
            args.onValueChange?.(next);
          }}
        />
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          Quantity: {value}; changes: {changes}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Stepper>;
type Story = StoryObj<typeof meta>;
const Outlined: Story = {};
const OutlinedMedium: Story = { args: { size: "medium" } };
const OutlinedLarge: Story = { args: { size: "large" } };
const OutlinedDisabled: Story = { args: { isDisabled: true } };
const RoundButton: Story = {
  args: { variant: "roundButton" },
};
const RoundButtonMedium: Story = {
  args: { variant: "roundButton", size: "medium" },
};
const RoundButtonLarge: Story = {
  args: { variant: "roundButton", size: "large" },
};
const RoundButtonDisabled: Story = {
  args: { variant: "roundButton", isDisabled: true },
};
const OutlinedRoundButton: Story = {
  args: { variant: "outlinedRoundButton" },
};
const OutlinedRoundButtonMedium: Story = {
  args: { variant: "outlinedRoundButton", size: "medium" },
};
const OutlinedRoundButtonLarge: Story = {
  args: { variant: "outlinedRoundButton", size: "large" },
};
const OutlinedRoundButtonDisabled: Story = {
  args: { variant: "outlinedRoundButton", isDisabled: true },
};
const Minimal: Story = {
  args: { variant: "minimal" },
};
const MinimalMedium: Story = {
  args: { variant: "minimal", size: "medium" },
};
const MinimalLarge: Story = {
  args: { variant: "minimal", size: "large" },
};
const MinimalDisabled: Story = {
  args: { variant: "minimal", isDisabled: true },
};
const AtMinimum: Story = { args: { value: 0 } };
const AtMaximum: Story = { args: { value: 10 } };
const Fractional: Story = { args: { value: 0.2, step: 0.1, max: 0.35 } };
const LargeCount: Story = { args: { value: 10000, max: 10005 } };

export default meta;
export {
  Outlined,
  OutlinedMedium,
  OutlinedLarge,
  OutlinedDisabled,
  RoundButton,
  RoundButtonMedium,
  RoundButtonLarge,
  RoundButtonDisabled,
  OutlinedRoundButton,
  OutlinedRoundButtonMedium,
  OutlinedRoundButtonLarge,
  OutlinedRoundButtonDisabled,
  Minimal,
  MinimalMedium,
  MinimalLarge,
  MinimalDisabled,
  AtMinimum,
  AtMaximum,
  Fractional,
  LargeCount,
};
