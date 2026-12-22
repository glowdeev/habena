import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { DatePicker } from "./DatePicker";

const meta = {
  title: "Atoms/DatePicker",
  component: DatePicker,
  parameters: {
    docs: {
      description: {
        component:
          "Inline month calendar with single local-date selection. minimumDate is inclusive and ignores time of day. Hover and pressed come from real interaction.",
      },
    },
  },
  args: {
    value: new Date(2026, 10, 15),
    onChange: action("onChange"),
  },
  argTypes: {
    value: { control: false },
    minimumDate: { control: false },
    showMonthNavigation: { control: "boolean" },
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <View className="gap-space-4 w-full">
        <DatePicker
          {...args}
          value={value}
          onChange={(next) => {
            setValue(next);
            args.onChange(next);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Selected:{" "}
          {value
            ? value.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })
            : "None"}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof DatePicker>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};
const Empty: Story = { args: { value: null } };
const MinimumDate: Story = {
  args: { minimumDate: new Date(2026, 10, 15) },
};
const SelectedBeforeMinimum: Story = {
  args: { minimumDate: new Date(2026, 10, 20) },
};
const CustomWeekdayLabels: Story = {
  args: { weekdayLabels: ["D", "L", "M", "X", "J", "V", "S"] },
};
const SixWeekMonth: Story = { args: { value: new Date(2023, 6, 15) } };
const NarrowCalendar: Story = {
  decorators: [
    (Story) => (
      <View className="w-[280px] max-w-full">
        <Story />
      </View>
    ),
  ],
};
// No Figma design yet.
const MonthNavigation: Story = { args: { showMonthNavigation: true } };

export default meta;
export {
  Default,
  Empty,
  MinimumDate,
  SelectedBeforeMinimum,
  CustomWeekdayLabels,
  SixWeekMonth,
  NarrowCalendar,
  MonthNavigation,
};
