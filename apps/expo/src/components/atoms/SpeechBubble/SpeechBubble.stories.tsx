import type { Meta, StoryObj } from "@storybook/react-native";

import { SpeechBubble } from "./SpeechBubble";

const meta = {
  title: "Atoms/SpeechBubble",
  component: SpeechBubble,
  args: {
    message: "This message appears\none letter at a time.",
    animated: true,
  },
} satisfies Meta<typeof SpeechBubble>;

type Story = StoryObj<typeof meta>;
const Typing: Story = {};
const Static: Story = { args: { animated: false } };
const ShortMessage: Story = { args: { message: "Hello!" } };
const LongMessage: Story = {
  args: {
    message:
      "A long message wraps over several lines, and the bubble grows with it so that all of the text stays visible.",
  },
};
const Empty: Story = { args: { message: "" } };
const Compact: Story = {
  args: {
    compact: true,
    message: "The compact bubble is smaller. Use it next to other content.",
  },
};
const TailBottomOneLine: Story = {
  args: {
    tail: "bottom",
    animated: false,
    message: "One moment. Saving your changes.",
  },
};
const TailBottomThreeLines: Story = {
  args: {
    tail: "bottom",
    message:
      "With the tail at the bottom, the bubble takes the width of its text and centers each line of the message.",
  },
};

export default meta;
export {
  Typing,
  Static,
  ShortMessage,
  LongMessage,
  Empty,
  Compact,
  TailBottomOneLine,
  TailBottomThreeLines,
};
