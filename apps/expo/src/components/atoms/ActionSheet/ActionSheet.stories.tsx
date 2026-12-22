import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import type { ActionSheetAction, ActionSheetProps } from "./ActionSheet";
import { IconOutlineCircle } from "../../icons";
import { Button } from "../Button/Button";
import { ActionSheet } from "./ActionSheet";

const figmaActions: ActionSheetAction[] = [
  { id: "1", label: "Action" },
  { id: "2", label: "Action" },
  { id: "3", label: "Action" },
  { id: "4", label: "Action" },
  { id: "5", label: "Action" },
  { id: "6", label: "Disabled Action", type: "disabled" },
  { id: "7", label: "Destructive Action", type: "destructive" },
];

const iconActions: ActionSheetAction[] = [
  { id: "projects", label: "Manage projects", icon: IconOutlineCircle },
  { id: "share", label: "Share workspace", icon: IconOutlineCircle },
];

function InteractiveSheet(args: ActionSheetProps) {
  const [visible, setVisible] = useState(false);
  const [result, setResult] = useState("No action selected");
  return (
    <View className="gap-space-4">
      <Text className="font-typography-font-weight-bold text-typography-font-size-xl text-semantic-fg-base font-sans">
        Event actions
      </Text>
      <Button label="Open action sheet" onPress={() => setVisible(true)} />
      <Text
        accessibilityLiveRegion="polite"
        className="text-semantic-fg-base text-typography-font-size-md font-sans"
      >
        {result}
      </Text>
      <ActionSheet
        {...args}
        visible={visible}
        onSelect={(action) => {
          setResult("Selected: " + action.label);
          args.onSelect(action);
        }}
        onDismiss={(reason) => {
          setVisible(false);
          if (reason !== "action") setResult("Dismissed: " + reason);
          args.onDismiss(reason);
        }}
      />
    </View>
  );
}

const meta = {
  title: "Atoms/ActionSheet",
  component: ActionSheet,
  args: {
    visible: false,
    actions: figmaActions,
    onSelect: action("onSelect"),
    onDismiss: action("onDismiss"),
  },
  argTypes: {
    visible: { control: false },
    actions: { control: false },
    variant: {
      control: "select",
      options: ["default", "simple", "rounded"],
    },
    showCancel: { control: "boolean" },
  },
  render: (args) => <InteractiveSheet {...args} />,
} satisfies Meta<typeof ActionSheet>;

type Story = StoryObj<typeof meta>;

// Light and dark follow the device color scheme (Figma Mode).
const NoHeader: Story = {};
const WithHeader: Story = {
  args: {
    title: "A Short Title Is Best",
    description: "A message should be a short, complete sentence.",
  },
};
const ThreeActions: Story = {
  args: {
    actions: [
      { id: "edit", label: "Edit" },
      { id: "share", label: "Share" },
      { id: "delete", label: "Delete", type: "destructive" },
    ],
  },
};
const TitleOnlyWithDisabledAction: Story = {
  args: {
    title: "Report options",
    actions: [
      { id: "track", label: "Download report" },
      { id: "cancel", label: "Archive report", type: "disabled" },
    ],
  },
};
const WithoutCancel: Story = {
  args: {
    showCancel: false,
    actions: [
      { id: "photo", label: "Take photo" },
      { id: "library", label: "Choose from library" },
    ],
  },
};
const Simple: Story = {
  args: {
    variant: "simple",
    title: "Your review",
    actions: [
      { id: "edit", label: "Edit review" },
      { id: "delete", label: "Delete review", type: "destructive" },
    ],
  },
};
const Rounded: Story = {
  args: { variant: "rounded", title: "Design team", actions: iconActions },
};

export default meta;
export {
  NoHeader,
  WithHeader,
  ThreeActions,
  TitleOnlyWithDisabledAction,
  WithoutCancel,
  Simple,
  Rounded,
};
