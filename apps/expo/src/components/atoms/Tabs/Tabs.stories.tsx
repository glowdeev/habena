import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { IconOutlineCircle } from "../../icons";
import { Tabs } from "./Tabs";

const items = [
  { value: "events", label: "Events" },
  { value: "tickets", label: "Tickets" },
  { value: "saved", label: "Saved" },
  { value: "past", label: "Past" },
  { value: "nearby", label: "Nearby" },
];
const meta = {
  title: "Atoms/Tabs",
  component: Tabs,
  args: {
    items: items.slice(0, 2),
    value: "events",
    onValueChange: action("onValueChange"),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [changes, setChanges] = useState(0);
    return (
      <View className="gap-space-4 w-full">
        <Tabs
          {...args}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            setChanges(changes + 1);
            args.onValueChange?.(next);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Current view: {value}; changes: {changes}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Tabs>;
type Story = StoryObj<typeof meta>;
const TwoTabs: Story = {};
const ThreeTabs: Story = { args: { items: items.slice(0, 3) } };
const FourTabs: Story = { args: { items: items.slice(0, 4) } };
const FiveTabs: Story = { args: { items } };
const WithIcons: Story = {
  args: {
    items: items.slice(0, 3).map((item) => ({
      ...item,
      icon: ({ color, size }) => (
        <IconOutlineCircle size={size} color={color} />
      ),
    })),
  },
};
const LongLabels: Story = {
  args: {
    items: [
      { value: "events", label: "Events happening in your city" },
      { value: "tickets", label: "Tickets you have purchased" },
    ],
  },
};
const Empty: Story = { args: { items: [] } };

export default meta;
export { TwoTabs, ThreeTabs, FourTabs, FiveTabs, WithIcons, LongLabels, Empty };
