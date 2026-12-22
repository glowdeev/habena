import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import {
  IconOutlineBookmark,
  IconOutlineCircle,
  IconOutlinePencil,
} from "../../icons";
import { ButtonGroup } from "./ButtonGroup";

const items = [
  { value: "left", label: "Left" },
  { value: "middle", label: "Middle" },
  { value: "right", label: "Right" },
];

const meta = {
  title: "Atoms/ButtonGroup",
  component: ButtonGroup,
  args: { items, onPress: action("onPress") },
  render: function Render(args) {
    const [lastAction, setLastAction] = useState("none");
    const [count, setCount] = useState(0);
    return (
      <View className="gap-space-4 w-full">
        <ButtonGroup
          {...args}
          onPress={(value) => {
            setLastAction(value);
            setCount((previous) => previous + 1);
            args.onPress?.(value);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Last action: {lastAction}; presses: {count}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof ButtonGroup>;

type Story = StoryObj<typeof meta>;

const Default: Story = { args: { style: { width: 320, maxWidth: "100%" } } };
const TwoItems: Story = {
  args: { items: [items[0], items[2]].filter((item) => item !== undefined) },
};
const FourItems: Story = {
  args: {
    items: ["Mon", "Tue", "Wed", "Thu"].map((label) => ({
      label,
      value: label.toLowerCase(),
    })),
  },
};
const FiveItems: Story = {
  args: {
    items: ["Mon", "Tue", "Wed", "Thu", "Fri"].map((label) => ({
      label,
      value: label.toLowerCase(),
    })),
  },
};
const HasIcon: Story = {
  args: {
    items: [
      { value: "save", label: "Save", icon: IconOutlineBookmark },
      { value: "edit", label: "Edit", icon: IconOutlinePencil },
      { value: "share", label: "Share", icon: IconOutlineCircle },
    ],
    style: { width: 404, maxWidth: "100%" },
  },
};
const HasIconTwoItems: Story = {
  args: {
    items: [
      { value: "edit", label: "Edit", icon: IconOutlinePencil },
      { value: "save", label: "Save", icon: IconOutlineBookmark },
    ],
  },
};
const HasIconFiveItems: Story = {
  args: {
    items: ["Mon", "Tue", "Wed", "Thu", "Fri"].map((label) => ({
      label,
      value: label.toLowerCase(),
      icon: IconOutlineCircle,
    })),
  },
};
const LongLabels: Story = {
  args: {
    items: [
      { value: "nearby", label: "Nearby performances" },
      { value: "upcoming", label: "Upcoming performances" },
    ],
    style: { width: 240, maxWidth: "100%" },
  },
};
const Empty: Story = { args: { items: [] } };

export default meta;
export {
  Default,
  TwoItems,
  FourItems,
  FiveItems,
  HasIcon,
  HasIconTwoItems,
  HasIconFiveItems,
  LongLabels,
  Empty,
};
