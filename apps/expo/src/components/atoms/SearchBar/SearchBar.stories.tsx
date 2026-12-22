import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { SearchBar } from "./SearchBar";

const meta = {
  title: "Atoms/SearchBar",
  component: SearchBar,
  args: {
    placeholder: "Search",
    onSearch: action("onSearch"),
    onChangeText: action("onChangeText"),
    onClear: action("onClear"),
    onBack: action("onBack"),
    onVoiceSearch: action("onVoiceSearch"),
  },
  argTypes: {
    variant: { control: "select", options: ["contained", "plain", "compact"] },
    hasVoiceSearch: { control: "boolean" },
  },
  render: function Render(args) {
    const [query, setQuery] = useState(args.value ?? args.defaultValue ?? "");
    const [lastAction, setLastAction] = useState("Ready");
    return (
      <View className="gap-space-4 w-full">
        <SearchBar
          {...args}
          value={query}
          onChangeText={(next) => {
            setQuery(next);
            args.onChangeText?.(next);
          }}
          onSearch={(next) => {
            setLastAction(`Submitted: ${next || "(empty)"}`);
            args.onSearch?.(next);
          }}
          onClear={() => {
            setLastAction("Cleared");
            args.onClear?.();
          }}
          onBack={() => {
            setLastAction("Back pressed");
            args.onBack?.();
          }}
          onVoiceSearch={() => {
            setLastAction("Voice requested");
            args.onVoiceSearch?.();
          }}
          onFocus={(event) => {
            setLastAction("Focused");
            args.onFocus?.(event);
          }}
        />
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          Query: {query || "(empty)"}
        </Text>
        <Text
          className="text-semantic-fg-base font-sans"
          accessibilityLiveRegion="polite"
        >
          {lastAction}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof SearchBar>;

type Story = StoryObj<typeof meta>;
const Empty: Story = {};
const Focused: Story = { args: { autoFocus: true } };
const Filled: Story = { args: { defaultValue: "Website redesign" } };
const NoContainer: Story = {
  args: { variant: "plain" },
};
const NoContainerFocused: Story = {
  args: { variant: "plain", autoFocus: true },
};
const NoContainerFilled: Story = {
  args: { variant: "plain", defaultValue: "Website redesign" },
};
const WithoutVoice: Story = { args: { hasVoiceSearch: false } };
const LongQuery: Story = {
  args: {
    defaultValue:
      "Design reviews, research notes and planning documents nearby",
  },
};
const ReadOnly: Story = {
  args: { editable: false, defaultValue: "Website redesign" },
};

// No Figma design yet.
const Compact: Story = {
  args: {
    variant: "compact",
    placeholder: "Search this team",
    hasVoiceSearch: false,
  },
};

export default meta;
export {
  Compact,
  Empty,
  Focused,
  Filled,
  NoContainer,
  NoContainerFocused,
  NoContainerFilled,
  ReadOnly,
  WithoutVoice,
  LongQuery,
};
