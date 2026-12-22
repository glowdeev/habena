import type { Meta, StoryObj } from "@storybook/react-vite";

import { SpeechBubble } from "./SpeechBubble";

const meta = {
  title: "Atoms/SpeechBubble",
  component: SpeechBubble,
  args: { message: "Hi! I will help you set up your account." },
  argTypes: { tail: { control: "select", options: ["left", "bottom"] } },
} satisfies Meta<typeof SpeechBubble>;

type Story = StoryObj<typeof meta>;

const Default: Story = {};

const Compact: Story = { args: { compact: true } };

const TailBottom: Story = { args: { tail: "bottom" } };

const LongMessage: Story = {
  args: {
    message:
      "Tell us about your work, then invite your team so everyone can follow along.",
  },
};

export default meta;
export { Compact, Default, LongMessage, TailBottom };
