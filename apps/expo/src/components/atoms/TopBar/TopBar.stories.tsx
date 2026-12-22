import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { IconOutlineBookmark, IconOutlineSearch } from "../../icons";
import { TopBar } from "./TopBar";

const trailingIcons = [
  { label: "Save", icon: IconOutlineBookmark, onPress: action("save") },
  { label: "Search", icon: IconOutlineSearch, onPress: action("search") },
] as const;

const meta = {
  title: "Atoms/TopBar",
  component: TopBar,
  args: {
    title: "Title",
    variant: "centerAligned",
    leadingLabel: "Back",
    safeArea: false,
    onLeadingPress: action("leading"),
    onTrailingPress: action("trailing"),
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["centerAligned", "leftAligned", "large"],
    },
    leadingAction: {
      control: "select",
      options: ["none", "icon", "label", "iconAndLabel"],
    },
    trailingAction: {
      control: "select",
      options: ["none", "label", "icon", "button"],
    },
    trailingIcons: { control: false },
    leadingIcon: { control: false },
  },
  render: function Render(args) {
    const [lastAction, setLastAction] = useState("None");

    return (
      <View className="bg-semantic-bg-muted m-[-16px] flex-1">
        <TopBar
          {...args}
          onLeadingPress={() => {
            setLastAction("Leading");
            args.onLeadingPress?.();
          }}
          onTrailingPress={() => {
            setLastAction("Trailing");
            args.onTrailingPress?.();
          }}
        />
        <View className="p-space-4 gap-space-2">
          <Text
            accessibilityLiveRegion="polite"
            className="text-semantic-fg-base font-sans"
          >
            Last action: {lastAction}
          </Text>
        </View>
      </View>
    );
  },
} satisfies Meta<typeof TopBar>;

type Story = StoryObj<typeof meta>;

const CenterAligned: Story = {};
const CenterAlignedLabel: Story = {
  args: {
    leadingAction: "label",
    leadingLabel: "Cancel",
    trailingAction: "label",
    trailingLabel: "Done",
  },
};
const CenterAlignedIconAndLabel: Story = {
  args: {
    leadingAction: "iconAndLabel",
    trailingAction: "icon",
    trailingIcons,
  },
};
const CenterAlignedButton: Story = {
  args: { trailingAction: "button", trailingLabel: "Save" },
};
const LeftAligned: Story = {
  args: { variant: "leftAligned" },
};
const LeftAlignedNoLeading: Story = {
  args: {
    variant: "leftAligned",
    leadingAction: "none",
    trailingAction: "icon",
    trailingIcons,
  },
};
const LeftAlignedLabel: Story = {
  args: {
    variant: "leftAligned",
    trailingAction: "label",
    trailingLabel: "Done",
  },
};
const LeftAlignedButton: Story = {
  args: {
    variant: "leftAligned",
    trailingAction: "button",
    trailingLabel: "Save",
  },
};
const Large: Story = {
  args: { variant: "large", title: "Large Title" },
};
const LargeCaption: Story = {
  args: { variant: "large", title: "My reports", caption: "3 in progress" },
};
const LargeBackIcons: Story = {
  args: {
    variant: "large",
    title: "Saved projects",
    leadingAction: "icon",
    trailingAction: "icon",
    trailingIcons,
  },
};
const LargeBackLabel: Story = {
  args: {
    variant: "large",
    title: "Edit profile",
    leadingAction: "icon",
    trailingAction: "label",
    trailingLabel: "Done",
  },
};
const LargeButtonCaption: Story = {
  args: {
    variant: "large",
    title: "New project",
    caption: "Step 1 of 3",
    leadingAction: "icon",
    trailingAction: "button",
    trailingLabel: "Save",
  },
};
const LongTitle: Story = {
  args: {
    title: "A very long project title that needs to truncate in the bar",
  },
};
// No Figma design yet.
const LeadingDisabled: Story = { args: { isLeadingDisabled: true } };
const SafeArea: Story = { args: { safeArea: true } };

export default meta;
export {
  CenterAligned,
  CenterAlignedLabel,
  CenterAlignedIconAndLabel,
  CenterAlignedButton,
  LeftAligned,
  LeftAlignedNoLeading,
  LeftAlignedLabel,
  LeftAlignedButton,
  Large,
  LargeCaption,
  LargeBackIcons,
  LargeBackLabel,
  LargeButtonCaption,
  LongTitle,
  LeadingDisabled,
  SafeArea,
};
