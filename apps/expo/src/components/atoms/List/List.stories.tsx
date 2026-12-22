import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { action } from "storybook/actions";

import type { ListAction, ListLeadingContent, ListProps } from "./List";
import avatarImage from "../../assets/avatars/portrait.png";
import { IconOutlineBell, IconOutlineChevronRight } from "../../icons";
import { List } from "./List";

const actions: ListAction[] = [
  "none",
  "link",
  "icon",
  "button",
  "switch",
  "checkbox",
  "radio",
];
const leadingContents: ListLeadingContent[] = ["none", "avatar", "icon"];

const meta = {
  title: "Atoms/List",
  component: List,
  args: {
    label: "Label",
    onPress: action("onPress"),
    onActionPress: action("onActionPress"),
    onCheckedChange: action("onCheckedChange"),
  },
  render: function Render(args) {
    const [isChecked, setIsChecked] = useState(args.isChecked ?? false);
    const [lastAction, setLastAction] = useState("none");
    return (
      <View className="gap-space-4 bg-semantic-bg-subtle p-space-4 w-full">
        <List
          {...args}
          isChecked={isChecked}
          onPress={
            args.onPress
              ? () => {
                  setLastAction("row");
                  args.onPress?.();
                }
              : undefined
          }
          onActionPress={() => {
            setLastAction("action");
            args.onActionPress?.();
          }}
          onCheckedChange={(value) => {
            setIsChecked(value);
            setLastAction(value ? "checked" : "unchecked");
            args.onCheckedChange?.(value);
          }}
        />
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          Last action: {lastAction}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof List>;

type Story = StoryObj<typeof meta>;

function Matrix(props: Omit<ListProps, "label">) {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  return (
    <ScrollView
      className="bg-semantic-bg-subtle w-full"
      contentContainerClassName="gap-space-3 p-space-4"
    >
      {leadingContents.flatMap((leadingContent) =>
        [false, true].flatMap((hasCaption) =>
          actions.map((type) => {
            const key = `${leadingContent}-${String(hasCaption)}-${type}`;
            return (
              <List
                {...props}
                key={key}
                leadingContent={leadingContent}
                avatarSource={avatarImage}
                label={`${leadingContent} / ${type}`}
                caption={hasCaption ? "Caption" : undefined}
                action={type}
                actionLabel={type === "button" ? "Button" : "Action"}
                isChecked={checked[key] ?? true}
                onActionPress={action("onActionPress")}
                onCheckedChange={(value) =>
                  setChecked((previous) => ({ ...previous, [key]: value }))
                }
              />
            );
          }),
        ),
      )}
    </ScrollView>
  );
}

const Default: Story = { args: { onPress: undefined } };
const WithCaption: Story = {
  args: { label: "Home address", caption: "12 Rose Street" },
};
const LeadingAvatar: Story = {
  args: {
    leadingContent: "avatar",
    avatarSource: avatarImage,
    label: "Show my profile",
    action: "switch",
    isChecked: true,
  },
};
const LeadingIcon: Story = {
  args: {
    leadingContent: "icon",
    leadingIcon: IconOutlineBell,
    label: "Notifications",
    caption: "Push and email",
    action: "icon",
    trailingIcon: IconOutlineChevronRight,
  },
};
const LinkAction: Story = {
  args: {
    label: "Home address",
    caption: "12 Rose Street",
    action: "link",
    actionLabel: "Edit",
    onPress: undefined,
  },
};
const ButtonAction: Story = {
  args: {
    label: "Payment method",
    caption: "Visa ending 4242",
    action: "button",
    actionLabel: "Change",
    onPress: undefined,
  },
};
const SwitchAction: Story = { args: { action: "switch", isChecked: true } };
const CheckboxAction: Story = {
  args: { label: "Save address for next time", action: "checkbox" },
};
const RadioAction: Story = {
  args: {
    label: "Standard delivery",
    caption: "3 to 5 days",
    action: "radio",
    isChecked: true,
  },
};
const AllVariants: Story = { render: () => <Matrix /> };
const HasPadding: Story = {
  render: () => <Matrix variant="hasPadding" />,
};
const Card: Story = {
  render: () => <Matrix variant="card" />,
};
const CenteredText: Story = {
  render: () => (
    <View className="gap-space-3 bg-semantic-bg-subtle p-space-4 w-full">
      <List variant="centeredText" label="Log out" />
      <List
        variant="centeredText"
        label="Free delivery"
        caption="For all members"
      />
      <List variant="centeredText" label="Help center" action="icon" />
      <List
        variant="centeredText"
        label="Help center"
        caption="Answers to common questions"
        action="icon"
        trailingIcon={IconOutlineChevronRight}
      />
    </View>
  ),
};
// No Figma design yet: disabled rows are a code-only state.
const Disabled: Story = {
  args: {
    disabled: true,
    label: "Disabled row",
    caption: "Unavailable",
    action: "checkbox",
    isChecked: true,
  },
};
const LongContent: Story = {
  args: {
    label:
      "A long event name that wraps over multiple lines without hiding the action",
    caption:
      "Supporting information can also span several lines and the row grows to keep the complete message readable.",
    leadingContent: "avatar",
    avatarSource: avatarImage,
    action: "button",
    actionLabel: "Button",
  },
};

export default meta;
export {
  AllVariants,
  ButtonAction,
  Card,
  CenteredText,
  CheckboxAction,
  Default,
  Disabled,
  HasPadding,
  LeadingAvatar,
  LeadingIcon,
  LinkAction,
  LongContent,
  RadioAction,
  SwitchAction,
  WithCaption,
};
