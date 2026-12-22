import type { Meta, StoryObj } from "@storybook/react-native";
import { View } from "react-native";

import { Spinner } from "./Spinner";

type Story = StoryObj<typeof meta>;

const meta = {
  title: "Atoms/Spinner",
  component: Spinner,
  args: { accessibilityLabel: "Loading", size: "large" },
  argTypes: { size: { control: "select", options: ["small", "large"] } },
  render: (args) => (
    <View className="bg-semantic-bg-canvas h-[320px] w-full">
      <Spinner {...args} />
    </View>
  ),
} satisfies Meta<typeof Spinner>;

const Default: Story = {};
const Small: Story = { args: { size: "small" } };
const Contained: Story = {
  render: (args) => (
    <View className="bg-semantic-bg-surface h-[160px] w-[240px] self-center">
      <Spinner {...args} />
    </View>
  ),
};

export default meta;
export { Default, Small, Contained };
