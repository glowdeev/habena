import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { SegmentedControl } from "./SegmentedControl";

const options = [
  { value: "all", label: "All" },
  { value: "nearby", label: "Nearby" },
  { value: "popular", label: "Popular" },
  { value: "saved", label: "Saved" },
  { value: "past", label: "Past" },
];
const meta = {
  title: "Atoms/SegmentedControl",
  component: SegmentedControl,
  args: {
    options: options.slice(0, 2),
    value: "all",
    onValueChange: action("onValueChange"),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [changes, setChanges] = useState(0);
    return (
      <View className="gap-space-4 w-full">
        <View className="bg-semantic-bg-surface p-space-2 rounded-full">
          <SegmentedControl
            {...args}
            value={value}
            onValueChange={(next) => {
              setValue(next);
              setChanges(changes + 1);
              args.onValueChange?.(next);
            }}
          />
        </View>
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Selected: {value}; changes: {changes}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof SegmentedControl>;
type Story = StoryObj<typeof meta>;
const TwoSegments: Story = {};
const ThreeSegments: Story = {
  args: { options: options.slice(0, 3), value: "popular" },
};
const FourSegments: Story = {
  args: { options: options.slice(0, 4), value: "nearby" },
};
const FiveSegments: Story = { args: { options, value: "nearby" } };
const LongLabels: Story = {
  args: {
    options: [
      { value: "all", label: "All events happening in your city" },
      { value: "nearby", label: "Events within walking distance" },
    ],
  },
};
const Empty: Story = { args: { options: [] } };

// No Figma design yet.
const Accent: Story = {
  args: {
    variant: "accent",
    options: [
      { value: "products", label: "Products" },
      { value: "reviews", label: "Reviews" },
    ],
    value: "products",
  },
};

// No Figma design yet.
const Muted: Story = {
  args: {
    variant: "muted",
    options: [
      { value: "all", label: "All" },
      { value: "unread", label: "Unread" },
    ],
  },
};

export default meta;
export {
  Accent,
  Muted,
  TwoSegments,
  ThreeSegments,
  FourSegments,
  FiveSegments,
  LongLabels,
  Empty,
};
