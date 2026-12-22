import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { ProgressIndicator } from "./ProgressIndicator";

const fillSteps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

const meta = {
  title: "Atoms/ProgressIndicator",
  component: ProgressIndicator,
  args: { value: 10, accessibilityLabel: "Upload progress" },
} satisfies Meta<typeof ProgressIndicator>;
type Story = StoryObj<typeof meta>;
const Bar: Story = {};
const BarWithLabel: Story = { args: { showLabel: true } };
const Circular: Story = {
  args: { variant: "circular" },
};
const CircularWithLabel: Story = {
  args: { variant: "circular", showLabel: true },
};
const Empty: Story = { args: { value: 0, showLabel: true } };
const Complete: Story = {
  args: { value: 100, variant: "circular", showLabel: true },
};
const CustomLabel: Story = {
  args: { value: 60, label: "3 of 5", showLabel: true },
};
const CircularCustomLabel: Story = {
  args: { value: 60, label: "3/5", showLabel: true, variant: "circular" },
};
const BarFillSteps: Story = {
  render: () => (
    <ScrollView contentContainerClassName="gap-space-4 p-space-4">
      {fillSteps.map((step) => (
        <ProgressIndicator
          key={step}
          accessibilityLabel={`Bar ${step}`}
          value={step}
          showLabel
        />
      ))}
    </ScrollView>
  ),
};
const CircularFillSteps: Story = {
  render: () => (
    <ScrollView contentContainerClassName="gap-space-4 p-space-4 flex-row flex-wrap">
      {fillSteps.map((step) => (
        <ProgressIndicator
          key={step}
          accessibilityLabel={`Ring ${step}`}
          value={step}
          variant="circular"
          showLabel
        />
      ))}
    </ScrollView>
  ),
};
const ProgressUpdates: Story = {
  render: function Render() {
    const [value, setValue] = useState(0);
    return (
      <View className="gap-space-6 w-full items-center">
        <ProgressIndicator
          accessibilityLabel="Circular upload"
          value={value}
          variant="circular"
          showLabel
        />
        <ProgressIndicator
          accessibilityLabel="Bar upload"
          value={value}
          showLabel
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Advance upload"
          onPress={() => setValue(value === 100 ? 0 : value + 25)}
          className="bg-semantic-accent-moderate p-space-4 rounded-full"
        >
          <Text className="text-semantic-accent-on-accent font-typography-font-weight-bold font-sans">
            {value === 100 ? "Reset" : "Advance"}
          </Text>
        </Pressable>
      </View>
    );
  },
};

export default meta;
export {
  Bar,
  BarWithLabel,
  Circular,
  CircularWithLabel,
  Empty,
  Complete,
  CustomLabel,
  CircularCustomLabel,
  BarFillSteps,
  CircularFillSteps,
  ProgressUpdates,
};
