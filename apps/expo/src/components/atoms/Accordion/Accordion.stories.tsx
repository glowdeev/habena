import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { action } from "storybook/actions";

import { Accordion } from "./Accordion";

const meta = {
  title: "Atoms/Accordion",
  component: Accordion,
  args: {
    title: "What is accordion in UI design?",
    content:
      "An accordion is a vertically stacked list of items that can be expanded or collapsed to reveal more information.",
    variant: "list",
    onExpandedChange: action("onExpandedChange"),
  },
  argTypes: {
    variant: { control: "select", options: ["list", "card"] },
    isExpanded: { control: "boolean" },
  },
} satisfies Meta<typeof Accordion>;

type Story = StoryObj<typeof meta>;

const List: Story = {};
const ListExpanded: Story = { args: { defaultExpanded: true } };
const Card: Story = { args: { variant: "card" } };
const CardExpanded: Story = {
  args: { variant: "card", defaultExpanded: true },
};
const LongContent: Story = {
  args: {
    variant: "card",
    title:
      "What should I know about accessible entry and finding my way around the venue?",
    content:
      "Step-free entrances are available at the main gate. Your ticket includes access to the main stage, the garden stage, and the quiet area. Ask a member of the venue team if you need assistance finding a seat or an accessible route.",
    defaultExpanded: true,
  },
};
const Controlled: Story = {
  render: function Render(args) {
    const [isExpanded, setIsExpanded] = useState(false);
    const [changes, setChanges] = useState(0);

    return (
      <View className="gap-space-4 w-full">
        <Accordion
          {...args}
          isExpanded={isExpanded}
          onExpandedChange={(nextExpanded) => {
            setIsExpanded(nextExpanded);
            setChanges((count) => count + 1);
            args.onExpandedChange?.(nextExpanded);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Section is {isExpanded ? "expanded" : "collapsed"}. Expansion changes:{" "}
          {changes}
        </Text>
      </View>
    );
  },
};
const ContentAction: Story = {
  args: {
    title: "Getting here",
    variant: "card",
    defaultExpanded: true,
  },
  render: function Render(args) {
    const [mapRequests, setMapRequests] = useState(0);

    return (
      <View className="gap-space-4 w-full">
        <Accordion
          {...args}
          content={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="View venue map"
              onPress={() => setMapRequests((count) => count + 1)}
              className="py-space-3"
            >
              <Text className="text-semantic-accent-bold font-sans underline">
                View venue map
              </Text>
            </Pressable>
          }
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Map requests: {mapRequests}
        </Text>
      </View>
    );
  },
};
const MultipleSections: Story = {
  render: (args) => (
    <View className="w-full">
      <Accordion
        {...args}
        title="When do doors open?"
        content="Doors open at 6 PM. The first band starts at 7 PM."
      />
      <Accordion
        {...args}
        title="What does my ticket include?"
        content="Your ticket includes entry to every stage."
      />
      <Accordion
        {...args}
        title="Is there accessible entry?"
        content="Step-free entry is available at the main gate."
      />
    </View>
  ),
};

export default meta;
export {
  List,
  ListExpanded,
  Card,
  CardExpanded,
  LongContent,
  Controlled,
  ContentAction,
  MultipleSections,
};
