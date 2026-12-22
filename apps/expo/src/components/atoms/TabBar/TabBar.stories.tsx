import type { Meta, StoryObj } from "@storybook/react-native";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import type { TabBarItem } from "./TabBar";
import {
  IconOutlineCircle,
  IconOutlineHome,
  IconOutlineMessageCircle,
  IconOutlineUser02,
  IconSolidCircle,
  IconSolidMessageCircle,
} from "../../icons";
import { TabBar } from "./TabBar";

const destinations: TabBarItem[] = [
  "Events",
  "Search",
  "Messages",
  "Tickets",
  "Profile",
].map((label) => ({
  key: label.toLowerCase(),
  label,
  renderIcon: ({ color, size, selected }) => {
    const Icon = selected ? IconSolidCircle : IconOutlineCircle;
    return <Icon size={size} color={color} />;
  },
}));

const exampleDestinations: TabBarItem[] = [
  {
    key: "home",
    label: "Home",
    badge: "dot",
    renderIcon: ({ color, size }) => (
      <IconOutlineHome size={size} color={color} />
    ),
  },
  {
    key: "messages",
    label: "Messages",
    badge: 2,
    renderIcon: ({ color, size, selected }) => {
      const Icon = selected ? IconSolidMessageCircle : IconOutlineMessageCircle;
      return <Icon size={size} color={color} />;
    },
  },
  {
    key: "me",
    label: "Me",
    renderIcon: ({ color, size }) => (
      <IconOutlineUser02 size={size} color={color} />
    ),
  },
];

const meta = {
  title: "Atoms/TabBar",
  component: TabBar,
  args: {
    items: destinations.slice(0, 3),
    value: "search",
    showLabels: true,
    safeArea: false,
    accessibilityLabel: "Main navigation",
    onValueChange: action("onValueChange"),
  },
  argTypes: {
    items: { control: false },
    onValueChange: { control: false },
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [changes, setChanges] = useState(0);

    useEffect(() => {
      setValue(args.value);
      setChanges(0);
    }, [args.value]);

    return (
      <View className="bg-semantic-bg-canvas gap-space-6 flex-1 justify-end">
        <View className="gap-space-2 flex-1 justify-center">
          <Text
            className="text-semantic-fg-base font-sans"
            accessibilityLiveRegion="polite"
          >
            {args.items.length === 0
              ? "No destinations available"
              : `Destination: ${args.items.find((item) => item.key === value)?.label ?? "None"}`}
          </Text>
          <Text className="text-semantic-fg-base font-sans">
            Selection changes: {changes}
          </Text>
        </View>
        <TabBar
          {...args}
          value={value}
          onValueChange={(nextValue) => {
            setValue(nextValue);
            setChanges((count) => count + 1);
            args.onValueChange(nextValue);
          }}
        />
      </View>
    );
  },
} satisfies Meta<typeof TabBar>;

type Story = StoryObj<typeof meta>;

const Labeled: Story = {};
const TwoDestinations: Story = {
  args: { items: destinations.slice(0, 2), value: "events" },
};
const FourDestinations: Story = {
  args: { items: destinations.slice(0, 4), value: "tickets" },
};
const FiveDestinations: Story = {
  args: { items: destinations, value: "messages" },
};
const IconOnly: Story = {
  args: { items: destinations, value: "messages", showLabels: false },
};
const Badges: Story = {
  args: { items: exampleDestinations, value: "messages" },
};
const IconOnlyBadges: Story = {
  args: { items: exampleDestinations, value: "messages", showLabels: false },
};
const BadgeOverflow: Story = {
  args: {
    items: exampleDestinations.map((item) => ({
      ...item,
      badge: item.key === "messages" ? 125 : item.badge,
    })),
    value: "messages",
  },
};
const Empty: Story = { args: { items: [], value: "" } };
const SafeArea: Story = { args: { safeArea: true, bottomInset: 21 } };
const DeviceSafeArea: Story = { args: { safeArea: true } };
const LongLabels: Story = {
  args: {
    items: destinations.map((item) => ({
      ...item,
      label: `${item.label} and saved preferences`,
    })),
    value: "messages",
  },
};

export default meta;
export {
  Labeled,
  TwoDestinations,
  FourDestinations,
  FiveDestinations,
  IconOnly,
  Badges,
  IconOnlyBadges,
  BadgeOverflow,
  Empty,
  SafeArea,
  DeviceSafeArea,
  LongLabels,
};
