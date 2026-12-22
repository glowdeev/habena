import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text, View } from "react-native";
import { action } from "storybook/actions";

import { Tooltip } from "./Tooltip";

const meta = {
  title: "Atoms/Tooltip",
  component: Tooltip,
  args: {
    content: "Tap to manage",
    accessibilityLabel: "Manage event help",
    onOpenChange: action("onOpenChange"),
    children: (
      <Text className="text-semantic-fg-base p-space-4 font-sans">
        Manage event
      </Text>
    ),
  },
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    const [changes, setChanges] = useState(0);
    return (
      <View className="gap-space-4 items-center">
        <Tooltip
          {...args}
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            setChanges(changes + 1);
            args.onOpenChange?.(next);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Tooltip: {open ? "open" : "closed"}; changes: {changes}
        </Text>
      </View>
    );
  },
} satisfies Meta<typeof Tooltip>;
type Story = StoryObj<typeof meta>;
const Contrast: Story = {};
const ContrastTop: Story = { args: { position: "top" } };
const ContrastRight: Story = { args: { position: "right" } };
const ContrastLeft: Story = { args: { position: "left" } };
const Subtle: Story = {
  args: { variant: "subtle" },
};
const SubtleTop: Story = {
  args: { variant: "subtle", position: "top" },
};
const SubtleRight: Story = {
  args: { variant: "subtle", position: "right" },
};
const SubtleLeft: Story = {
  args: { variant: "subtle", position: "left" },
};
const Accent: Story = {
  args: { variant: "accent" },
};
const AccentTop: Story = {
  args: { variant: "accent", position: "top" },
};
const AccentRight: Story = {
  args: { variant: "accent", position: "right" },
};
const AccentLeft: Story = {
  args: { variant: "accent", position: "left" },
};
const LongContent: Story = {
  args: {
    content:
      "Manage event settings, invite your friends, and review your ticket details here.",
  },
};
const Empty: Story = { args: { content: "" } };
const NearEdges: Story = {
  render: function Render() {
    return (
      <View className="flex-1">
        {(["top", "right", "bottom", "left"] as const).map((position) => (
          <Tooltip
            key={position}
            position={position}
            content={`Help near the ${position} edge`}
            accessibilityLabel={`${position} edge help`}
            style={{
              position: "absolute",
              ...(position === "top"
                ? { top: 0, left: "40%" }
                : position === "bottom"
                  ? { bottom: 0, left: "40%" }
                  : position === "left"
                    ? { left: 0, top: "50%" }
                    : { right: 0, top: "50%" }),
            }}
          >
            <Text className="text-semantic-fg-base p-space-2 font-sans">
              {position}
            </Text>
          </Tooltip>
        ))}
      </View>
    );
  },
};

export default meta;
export {
  Contrast,
  ContrastTop,
  ContrastRight,
  ContrastLeft,
  Subtle,
  SubtleTop,
  SubtleRight,
  SubtleLeft,
  Accent,
  AccentTop,
  AccentRight,
  AccentLeft,
  LongContent,
  Empty,
  NearEdges,
};
