import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { action } from "storybook/actions";

import type { SnackbarProps, SnackbarVariant } from "./Snackbar";
import { Snackbar } from "./Snackbar";

const meta = {
  title: "Atoms/Snackbar",
  component: Snackbar,
  args: {
    message: "This is a snack bar",
    onAction: action("onAction"),
    onDismiss: action("onDismiss"),
  },
} satisfies Meta<typeof Snackbar>;
type Story = StoryObj<typeof meta>;

function renderAllLayouts(variant: SnackbarVariant) {
  const actions: SnackbarProps[] = [
    { message: "This is a snack bar" },
    {
      message: "This is a snack bar",
      action: "text",
      actionLabel: "Action",
      onAction: action("onAction"),
    },
    {
      message: "This is a snack bar",
      action: "icon",
      actionLabel: "View details",
      onAction: action("onAction"),
    },
  ];
  return (
    <ScrollView contentContainerClassName="gap-space-3 p-space-4">
      {(["none", "icon"] as const).flatMap((leadingIcon) =>
        [undefined, "Here's a snack for you!"].flatMap((caption) =>
          actions.map((props) => (
            <Snackbar
              key={`${leadingIcon}-${caption ?? "none"}-${props.action ?? "none"}`}
              {...props}
              variant={variant}
              leadingIcon={leadingIcon}
              caption={caption}
            />
          )),
        ),
      )}
    </ScrollView>
  );
}

const Contrast: Story = {
  render: () => renderAllLayouts("contrast"),
};
const Accent: Story = {
  render: () => renderAllLayouts("accent"),
};
const Subtle: Story = {
  render: () => renderAllLayouts("subtle"),
};
const TextAction: Story = { args: { action: "text", actionLabel: "Undo" } };
const IconActionWithCaption: Story = {
  args: {
    message: "New request",
    caption: "A teammate asked for a review",
    action: "icon",
    actionLabel: "View request",
  },
};
const LeadingIconWithCaption: Story = {
  args: {
    message: "Report ready",
    caption: "Find the details in your reports",
    leadingIcon: "icon",
  },
};
const DisabledAction: Story = {
  args: { action: "text", actionLabel: "Undo", actionDisabled: true },
};
const ActionAndTimeout: Story = {
  render: function Render() {
    const [visible, setVisible] = useState(false);
    const [result, setResult] = useState("Not shown");
    const [actions, setActions] = useState(0);
    return (
      <View className="gap-space-4 w-full">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Show snackbar"
          onPress={() => {
            setVisible(true);
            setResult("Visible");
          }}
          className="bg-semantic-accent-moderate p-space-4 rounded-full"
        >
          <Text className="text-semantic-accent-on-accent text-center font-sans">
            Show snackbar
          </Text>
        </Pressable>
        {visible ? (
          <Snackbar
            message="Item removed"
            action="text"
            actionLabel="Undo"
            duration={6000}
            onAction={() => setActions(actions + 1)}
            onDismiss={(reason) => {
              setVisible(false);
              setResult(reason);
            }}
          />
        ) : null}
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Status: {result}; actions: {actions}
        </Text>
      </View>
    );
  },
};

export default meta;
export {
  Contrast,
  Accent,
  Subtle,
  TextAction,
  IconActionWithCaption,
  LeadingIconWithCaption,
  DisabledAction,
  ActionAndTimeout,
};
