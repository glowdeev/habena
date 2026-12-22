import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import {
  IconOutlineFile,
  IconOutlineHome,
  IconOutlineLayers,
  IconOutlineShoppingBag,
} from "../../icons";
import { Breadcrumb } from "./Breadcrumb";

const meta = {
  title: "Atoms/Breadcrumb",
  component: Breadcrumb,
  args: {
    items: [{ label: "Home" }, { label: "Reports" }],
    onItemPress: action("onItemPress"),
  },
  render: function Render(args) {
    const [lastActivated, setLastActivated] = useState("None");

    return (
      <View className="gap-space-4 bg-semantic-bg-canvas w-full">
        <Breadcrumb
          {...args}
          onItemPress={(item: { label: string }, index: number) => {
            setLastActivated(item.label);
            action("onItemPress")(item, index);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Last activated: {lastActivated}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Breadcrumb>;

type Story = StoryObj<typeof meta>;

const Level2: Story = {};
const Level3: Story = {
  args: {
    items: [
      { label: "Home" },
      { label: "Projects" },
      { label: "Website redesign" },
    ],
  },
};
const Level4: Story = {
  args: {
    items: [
      { label: "Home" },
      { label: "Team" },
      { label: "Projects" },
      { label: "Design review" },
    ],
  },
};
const HasIconLevel2: Story = {
  args: {
    hasIcon: true,
    items: [
      { label: "Home", icon: IconOutlineHome },
      { label: "Reports", icon: IconOutlineShoppingBag },
    ],
  },
};
const HasIconLevel3: Story = {
  args: {
    hasIcon: true,
    items: [
      { label: "Home", icon: IconOutlineHome },
      { label: "Projects", icon: IconOutlineLayers },
      { label: "Website redesign", icon: IconOutlineFile },
    ],
  },
};
const HasIconLevel4: Story = {
  args: {
    hasIcon: true,
    items: [
      { label: "Home", icon: IconOutlineHome },
      { label: "Team", icon: IconOutlineShoppingBag },
      { label: "Projects", icon: IconOutlineLayers },
      { label: "Design review", icon: IconOutlineFile },
    ],
  },
};
const Overflow: Story = {
  args: {
    items: [
      { label: "Home" },
      { label: "Company handbook and guides" },
      { label: "Engineering guidelines" },
      { label: "Code review checklist" },
    ],
  },
};
const Empty: Story = { args: { items: [] } };

export default meta;
export {
  Level2,
  Level3,
  Level4,
  HasIconLevel2,
  HasIconLevel3,
  HasIconLevel4,
  Overflow,
  Empty,
};
