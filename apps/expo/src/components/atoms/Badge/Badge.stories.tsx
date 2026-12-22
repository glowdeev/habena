import type { Meta, StoryObj } from "@storybook/react-native";
import { Text, View } from "react-native";

import type { BadgeContrast, BadgeProps, BadgeStatus } from "./Badge";
import { Badge } from "./Badge";

type Story = StoryObj<BadgeProps>;

const meta: Meta<typeof Badge> = {
  title: "Atoms/Badge",
  component: Badge,
};

const statuses: { status: BadgeStatus; label: string }[] = [
  { status: "success", label: "Success" },
  { status: "error", label: "Error" },
  { status: "warning", label: "Warning" },
  { status: "info", label: "Info" },
];
const contrasts: BadgeContrast[] = ["low", "high"];

const StatusAllVariants: Story = {
  render: () => (
    <View className="gap-space-4 w-full">
      {contrasts.map((contrast) => (
        <View key={contrast} className="gap-space-2">
          <Text className="text-semantic-fg-base font-typography-font-weight-bold font-sans">
            Contrast {contrast}
          </Text>
          {statuses.map(({ status, label }) => (
            <View key={status} className="gap-space-4 flex-row items-center">
              <Badge status={status} contrast={contrast} label={label} />
              <Badge
                status={status}
                contrast={contrast}
                leadingIcon="icon"
                label={label}
              />
            </View>
          ))}
        </View>
      ))}
    </View>
  ),
};
const Success: Story = { args: { label: "Success" } };
const ErrorWithIcon: Story = {
  args: { status: "error", leadingIcon: "icon", label: "Error" },
};
const WarningHighContrast: Story = {
  args: {
    status: "warning",
    contrast: "high",
    leadingIcon: "icon",
    label: "Warning",
  },
};
const InfoHighContrast: Story = {
  args: { status: "info", contrast: "high", label: "Info" },
};
const NotificationsAllSizes: Story = {
  render: () => (
    <View className="gap-space-6 flex-row items-center">
      <Badge
        type="notifications"
        label="7"
        accessibilityLabel="7 notifications"
      />
      <Badge
        type="notifications"
        size="medium"
        label="2"
        accessibilityLabel="2 notifications"
      />
      <Badge type="notifications" size="small" label="New notifications" />
    </View>
  ),
};
const NotificationsLarge: Story = {
  args: { type: "notifications", size: "large", label: "7" },
};
const NotificationsMedium: Story = {
  args: { type: "notifications", size: "medium", label: "2" },
};
const NotificationsSmall: Story = {
  args: { type: "notifications", size: "small", label: "New notifications" },
};

export default meta;
export {
  StatusAllVariants,
  Success,
  ErrorWithIcon,
  WarningHighContrast,
  InfoHighContrast,
  NotificationsAllSizes,
  NotificationsLarge,
  NotificationsMedium,
  NotificationsSmall,
};
