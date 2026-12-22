import type { Meta, StoryObj } from "@storybook/react-native";
import { ScrollView, Text, View } from "react-native";

import { Divider } from "./Divider";

const meta = {
  title: "Atoms/Divider",
  component: Divider,
  args: { variant: "thin", label: "OR" },
  argTypes: {
    variant: {
      control: "select",
      options: ["thin", "thick", "inset", "label"],
    },
    label: { control: "text" },
  },
  render: (args) => (
    <View className="bg-semantic-bg-surface dark:bg-semantic-bg-canvas h-space-20 w-full justify-center">
      <Divider {...args} />
    </View>
  ),
} satisfies Meta<typeof Divider>;

type Story = StoryObj<typeof meta>;

const FullWidthThin: Story = {};
const FullWidthThick: Story = { args: { variant: "thick" } };
const PaddedThin: Story = { args: { variant: "inset" } };
const HasLabel: Story = { args: { variant: "label" } };

const AllVariants: Story = {
  render: () => (
    <ScrollView contentContainerClassName="gap-space-6 py-space-4">
      {(
        [
          { variant: "thin", name: "Full Width Thin" },
          { variant: "thick", name: "Full Width Thick" },
          { variant: "inset", name: "Padded Thin" },
          { variant: "label", name: "Has Label" },
        ] as const
      ).map(({ variant, name }) => (
        <View key={variant} className="gap-space-2">
          <View className="bg-semantic-bg-surface dark:bg-semantic-bg-canvas h-space-20 justify-center">
            <Divider variant={variant} />
          </View>
          <Text className="text-typography-font-size-sm font-typography-font-weight-bold text-semantic-fg-base font-sans">
            {name}
          </Text>
        </View>
      ))}
    </ScrollView>
  ),
};

const LongLabel: Story = {
  args: { variant: "label", label: "Or continue with another sign-in method" },
  render: (args) => (
    <View className="gap-space-4 w-40 self-center">
      <Divider {...args} />
      <Text className="text-typography-font-size-xs text-semantic-fg-muted text-center font-sans">
        A long label stays within a narrow container.
      </Text>
    </View>
  ),
};

const EmptyLabel: Story = { args: { variant: "label", label: "" } };

export default meta;
export {
  FullWidthThin,
  FullWidthThick,
  PaddedThin,
  HasLabel,
  AllVariants,
  LongLabel,
  EmptyLabel,
};
