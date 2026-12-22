import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import type { SliderValue } from "./Slider";
import { Slider } from "./Slider";

const meta = {
  title: "Atoms/Slider",
  component: Slider,
  args: {
    accessibilityLabel: "Volume",
    value: 55,
    minimumValue: 0,
    maximumValue: 100,
    step: 1,
    onValueChange: action("onValueChange"),
    onSlidingStart: action("onSlidingStart"),
    onSlidingComplete: action("onSlidingComplete"),
  },
  render: function Render(args) {
    const [value, setValue] = useState<SliderValue>(args.value);
    const [changes, setChanges] = useState(0);
    const [completions, setCompletions] = useState(0);
    const [status, setStatus] = useState("Ready");
    const display = (current: SliderValue) =>
      typeof current === "number"
        ? current.toFixed(1)
        : current.map((item) => item.toFixed(1)).join(" – ");
    return (
      <View className="gap-space-4">
        <Text className="text-semantic-fg-base font-typography-font-weight-bold font-sans">
          {args.accessibilityLabel}
        </Text>
        <Slider
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setChanges((count) => count + 1);
            args.onValueChange?.(next);
          }}
          onSlidingStart={(next) => {
            setStatus("Dragging");
            args.onSlidingStart?.(next);
          }}
          onSlidingComplete={(next) => {
            setCompletions((count) => count + 1);
            setStatus("Finished");
            args.onSlidingComplete?.(next);
          }}
        />
        <View className="flex-row justify-between">
          <Text className="text-semantic-fg-subtle font-sans">
            {args.minimumValue}
          </Text>
          <Text className="text-semantic-fg-subtle font-sans">
            {args.maximumValue}
          </Text>
        </View>
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Value: {display(value)}
        </Text>
        <Text className="text-semantic-fg-base font-sans">
          Changes: {changes}; Completions: {completions}
        </Text>
        <Text className="text-semantic-fg-base font-sans">
          Status: {status}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Slider>;

type Story = StoryObj<typeof meta>;

const SingleValue: Story = {};
const Range: Story = {
  args: { accessibilityLabel: "Budget", value: [22, 77] },
};
const Disabled: Story = { args: { isDisabled: true } };
const DisabledRange: Story = {
  args: { accessibilityLabel: "Budget", value: [22, 77], isDisabled: true },
};
const Stepped: Story = {
  args: {
    accessibilityLabel: "Ticket quantity",
    minimumValue: 1,
    maximumValue: 10,
    value: 5,
    step: 1,
  },
};
const Continuous: Story = {
  args: {
    accessibilityLabel: "Playback",
    value: 0.4,
    minimumValue: 0,
    maximumValue: 1,
    step: 0,
  },
};
const NegativeValues: Story = {
  args: {
    accessibilityLabel: "Balance",
    value: 0,
    minimumValue: -50,
    maximumValue: 50,
    step: 5,
  },
};
const CollapsedRange: Story = {
  args: { accessibilityLabel: "Budget", value: [50, 50], step: 5 },
};
const FixedInterval: Story = {
  args: { value: 20, minimumValue: 20, maximumValue: 20 },
};

export default meta;
export {
  SingleValue,
  Range,
  Disabled,
  DisabledRange,
  Stepped,
  Continuous,
  NegativeValues,
  CollapsedRange,
  FixedInterval,
};
