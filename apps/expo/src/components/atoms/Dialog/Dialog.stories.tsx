import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { action } from "storybook/actions";

import { Dialog } from "./Dialog";

type Story = StoryObj<typeof meta>;

const meta = {
  title: "Atoms/Dialog",
  component: Dialog,
  argTypes: {
    visible: { control: false },
    headerContent: { control: false },
    children: { control: false },
    placement: {
      control: "select",
      options: ["center", "bottom", "tall"],
    },
    contentPadding: { control: "select", options: ["default", "none"] },
  },
  args: {
    visible: false,
    title: "Sign out?",
    description: "You will need your email and password to sign in again.",
    confirmLabel: "Sign out",
    cancelLabel: "Cancel",
    confirmDisabled: false,
    onConfirm: action("onConfirm"),
    onDismiss: action("onDismiss"),
  },
  render: function Render(args) {
    const [visible, setVisible] = useState(args.visible);
    const [result, setResult] = useState("No decision yet");
    return (
      <View className="gap-space-4 w-full">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open dialog"
          onPress={() => setVisible(true)}
          className="bg-semantic-accent-moderate min-h-size-lg rounded-corner-radius-full px-space-6 py-space-3 items-center"
        >
          <Text className="text-semantic-accent-on-accent font-typography-font-weight-bold font-sans">
            Open dialog
          </Text>
        </Pressable>
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base text-center font-sans"
        >
          {result}
        </Text>
        <Dialog
          {...args}
          visible={visible}
          onConfirm={() => {
            setResult("Confirmed");
            setVisible(false);
            args.onConfirm?.();
          }}
          onDismiss={(reason) => {
            setResult(`Dismissed: ${reason}`);
            setVisible(false);
            args.onDismiss(reason);
          }}
        />
      </View>
    );
  },
} satisfies Meta<typeof Dialog>;

const Default: Story = {};

const DiscardChanges: Story = {
  args: {
    title: "Discard changes?",
    description: "Your edits to this project will be lost.",
    confirmLabel: "Discard",
    cancelLabel: "Keep editing",
  },
};

const DisabledConfirmation: Story = {
  args: {
    title: "Review before continuing",
    description:
      "Confirmation is unavailable. You can still cancel or press Android Back.",
    confirmDisabled: true,
    confirmLabel: "Continue",
    cancelLabel: "Cancel",
  },
};

const LongContent: Story = {
  args: {
    title: "Review the details before confirming your changes",
    description: Array.from(
      { length: 8 },
      (_, index) =>
        `Section ${index + 1}: Check the event date, venue and ticket details carefully. Your changes are only saved after you confirm.`,
    ).join("\n\n"),
    confirmLabel: "Confirm all changes and continue",
    cancelLabel: "Go back and keep editing",
  },
};

const TitleOnly: Story = {
  args: {
    title: "Save changes?",
    description: undefined,
    confirmLabel: "Save",
    cancelLabel: "Keep editing",
  },
};

const BottomSheet: Story = {
  args: {
    placement: "bottom",
    showActions: false,
    onConfirm: undefined,
    title: "Your lists",
    description: undefined,
    closeLabel: "Close lists",
    children: (
      <View className="gap-space-6">
        {["Design team", "Research team"].map((team) => (
          <Pressable
            key={team}
            accessibilityRole="button"
            accessibilityLabel={`Open ${team} list`}
            onPress={action(`Open ${team} list`)}
            className="gap-space-2 py-space-3"
          >
            <Text className="text-typography-font-size-md text-semantic-fg-base font-typography-font-weight-bold font-sans">
              {team}
            </Text>
            <Text className="text-typography-font-size-sm text-semantic-fg-muted font-sans">
              1 saved item
            </Text>
          </Pressable>
        ))}
      </View>
    ),
  },
};

const EmptyBottomSheet: Story = {
  ...BottomSheet,
  args: {
    ...BottomSheet.args,
    children: undefined,
    description: "Your saved lists will appear here.",
  },
};

const LongBottomSheet: Story = {
  ...BottomSheet,
  args: {
    ...BottomSheet.args,
    title: "Notifications",
    closeLabel: "Close notifications",
    children: (
      <View className="gap-space-6">
        {Array.from({ length: 16 }, (_, index) => (
          <View key={index} className="gap-space-2">
            <Text className="text-typography-font-size-md text-semantic-fg-base font-typography-font-weight-bold font-sans">
              Update {index + 1}
            </Text>
            <Text className="text-typography-font-size-sm text-semantic-fg-muted font-sans">
              Scroll through the updates. The header close action stays
              available.
            </Text>
          </View>
        ))}
      </View>
    ),
  },
};

const EdgeToEdgeBottomSheet: Story = {
  ...BottomSheet,
  args: {
    ...BottomSheet.args,
    title: "Notifications",
    closeLabel: "Close notifications",
    contentPadding: "none",
    children: (
      <View className="bg-semantic-bg-subtle px-space-4 py-space-6">
        <Text className="text-typography-font-size-md text-semantic-fg-base font-sans">
          You are all caught up.
        </Text>
      </View>
    ),
  },
};

const TallSheet: Story = {
  ...LongBottomSheet,
  args: { ...LongBottomSheet.args, placement: "tall" },
};

export default meta;
export {
  BottomSheet,
  Default,
  DiscardChanges,
  DisabledConfirmation,
  EdgeToEdgeBottomSheet,
  EmptyBottomSheet,
  LongBottomSheet,
  LongContent,
  TallSheet,
  TitleOnly,
};
