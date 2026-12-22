import type { Meta, StoryObj } from "@storybook/react-native";
import { useState } from "react";
import { Text as NativeText, View } from "react-native";
import { action } from "storybook/actions";

import {
  IconOutlineArrowRight as ArrowRight,
  IconOutlineCircle as Circle,
} from "../../icons";
import { Button } from "./Button";

const meta = {
  title: "Atoms/Button",
  component: Button,
  args: {
    label: "Button",
    hierarchy: "primary",
    size: "medium",
    iconPosition: "none",
    isLoading: false,
    isDisabled: false,
    isSkeleton: false,
    onPress: action("onPress"),
  },
  render: function Render(args) {
    const [pressCount, setPressCount] = useState(0);

    return (
      <View className="gap-space-4 w-full">
        <Button
          {...args}
          onPress={(event) => {
            setPressCount((count) => count + 1);
            args.onPress?.(event);
          }}
        />
        <NativeText
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          Press count: {pressCount}
        </NativeText>
      </View>
    );
  },
  argTypes: {
    hierarchy: {
      control: "select",
      options: [
        "primary",
        "secondary",
        "tertiary",
        "text",
        "destructive",
        "neutral",
        "muted",
      ],
    },
    size: {
      control: "select",
      options: ["small", "medium", "large", "fullWidth"],
    },
    iconPosition: {
      control: "select",
      options: ["none", "leading", "trailing", "iconOnly"],
    },
    icon: {
      control: "select",
      options: ["None", "Circle", "ArrowRight"],
      mapping: { None: undefined, Circle, ArrowRight },
    },
    provider: {
      control: "select",
      options: [undefined, "apple", "google", "facebook"],
    },
    layout: {
      control: "select",
      options: ["block", "dynamic", "iconOnly"],
    },
  },
} satisfies Meta<typeof Button>;

type Story = StoryObj<typeof meta>;

const Primary: Story = {};
const Secondary: Story = { args: { hierarchy: "secondary" } };
const Tertiary: Story = { args: { hierarchy: "tertiary" } };
const Text: Story = { args: { hierarchy: "text" } };
const Destructive: Story = {
  args: { hierarchy: "destructive", label: "Delete event" },
};
const LeadingIcon: Story = {
  args: { icon: Circle, iconPosition: "leading" },
};
const TrailingIcon: Story = {
  args: { icon: ArrowRight, iconPosition: "trailing" },
};
const IconOnly: Story = {
  args: { label: "Continue", icon: ArrowRight, iconPosition: "iconOnly" },
};
const Loading: Story = { args: { label: "Saving", isLoading: true } };
const Disabled: Story = { args: { isDisabled: true } };
const DisabledIconOnly: Story = {
  args: {
    label: "Continue",
    icon: ArrowRight,
    iconPosition: "iconOnly",
    isDisabled: true,
  },
};
const Skeleton: Story = { args: { isSkeleton: true } };

const Small: Story = { args: { size: "small" } };
const SmallTrailingIcon: Story = {
  args: {
    size: "small",
    hierarchy: "secondary",
    label: "Next",
    icon: ArrowRight,
    iconPosition: "trailing",
  },
};
const SmallIconOnly: Story = {
  args: {
    size: "small",
    hierarchy: "destructive",
    label: "Delete",
    icon: ArrowRight,
    iconPosition: "iconOnly",
  },
};
const SmallLoading: Story = {
  args: { size: "small", label: "Saving", isLoading: true },
};
const Large: Story = { args: { size: "large" } };
const LargeLeadingIcon: Story = {
  args: {
    size: "large",
    hierarchy: "secondary",
    icon: Circle,
    iconPosition: "leading",
  },
};
const LargeLoading: Story = {
  args: { size: "large", label: "Saving", isLoading: true },
};
const FullWidth: Story = {
  args: { size: "fullWidth" },
};
const FullWidthTrailingIcon: Story = {
  args: {
    size: "fullWidth",
    icon: ArrowRight,
    iconPosition: "trailing",
    isDisabled: true,
  },
};
const FullWidthLoading: Story = {
  args: { size: "fullWidth", hierarchy: "tertiary", isLoading: true },
};
const FullWidthSkeleton: Story = {
  args: { size: "fullWidth", isSkeleton: true },
};

const AppleBlock: Story = {
  args: { label: "Continue with Apple", provider: "apple" },
};
const GoogleBlock: Story = {
  args: { label: "Continue with Google", provider: "google" },
};
const FacebookBlock: Story = {
  args: { label: "Continue with Facebook", provider: "facebook" },
};
const SingleSignOnDynamic: Story = {
  args: {
    label: "Continue with Google",
    provider: "google",
    layout: "dynamic",
  },
};
const SingleSignOnIconOnly: Story = {
  args: {
    label: "Continue with Facebook",
    provider: "facebook",
    layout: "iconOnly",
  },
};
const SingleSignOnDisabled: Story = {
  args: {
    label: "Continue with Google",
    provider: "google",
    isDisabled: true,
  },
};

// No Figma design yet.
const Neutral: Story = { args: { hierarchy: "neutral" } };
// No Figma design yet.
const Muted: Story = { args: { hierarchy: "muted", label: "Remove" } };

export default meta;
export {
  Primary,
  Secondary,
  Tertiary,
  Text,
  Destructive,
  LeadingIcon,
  TrailingIcon,
  IconOnly,
  Loading,
  Disabled,
  DisabledIconOnly,
  Skeleton,
  Small,
  SmallTrailingIcon,
  SmallIconOnly,
  SmallLoading,
  Large,
  LargeLeadingIcon,
  LargeLoading,
  FullWidth,
  FullWidthTrailingIcon,
  FullWidthLoading,
  FullWidthSkeleton,
  AppleBlock,
  GoogleBlock,
  FacebookBlock,
  SingleSignOnDynamic,
  SingleSignOnIconOnly,
  SingleSignOnDisabled,
  Neutral,
  Muted,
};
