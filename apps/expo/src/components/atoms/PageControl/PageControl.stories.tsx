import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { PageControl } from "./PageControl";

const meta = {
  title: "Atoms/PageControl",
  component: PageControl,
  args: { count: 5, page: 0, onPageChange: action("onPageChange") },
  render: function Render(args) {
    const [page, setPage] = useState(args.page);
    return (
      <View className="gap-space-4">
        <View
          className={
            args.variant === "dotForBackground" ||
            args.variant === "barForBackground"
              ? "bg-semantic-bg-contrast p-space-4"
              : undefined
          }
        >
          <PageControl
            {...args}
            page={page}
            onPageChange={
              args.onPageChange
                ? (next) => {
                    setPage(next);
                    args.onPageChange?.(next);
                  }
                : undefined
            }
          />
        </View>
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base text-center font-sans"
        >
          Page: {page + 1}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof PageControl>;
type Story = StoryObj<typeof meta>;
const Dot: Story = {};
const Bar: Story = {
  args: { variant: "bar" },
};
const DotForBackground: Story = {
  args: { variant: "dotForBackground" },
};
const BarForBackground: Story = {
  args: { variant: "barForBackground" },
};
const ReadOnly: Story = { args: { onPageChange: undefined, page: 2 } };
const OnePage: Story = { args: { count: 1 } };
const Empty: Story = { args: { count: 0 } };

export default meta;
export {
  Dot,
  Bar,
  DotForBackground,
  BarForBackground,
  ReadOnly,
  OnePage,
  Empty,
};
