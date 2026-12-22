import type { Meta, StoryObj } from "@storybook/react-native";
import type { ImageSourcePropType } from "react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { action } from "storybook/actions";

import type { AvatarSize } from "./Avatar";
import portrait from "../../assets/avatars/portrait.png";
import { Avatar } from "./Avatar";

const brokenImage = { uri: "data:image/png;base64,aW52YWxpZA==" };
const sizes: AvatarSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];

const meta = {
  title: "Atoms/Avatar",
  component: Avatar,
  args: {
    name: "Nora Jones",
    size: "xl",
    onLoad: action("Image loaded"),
    onError: action("Image failed"),
  },
  argTypes: {
    size: { control: "select", options: sizes },
    fallback: { control: "select", options: ["initial", "icon"] },
    source: { control: false },
  },
  render: function Render(args) {
    const [status, setStatus] = useState("Loading image");

    return (
      <View className="gap-space-4 items-center">
        <Avatar
          {...args}
          onLoad={(event) => {
            setStatus("Image loaded");
            args.onLoad?.(event);
          }}
          onError={(event) => {
            setStatus("Image failed: fallback shown");
            args.onError?.(event);
          }}
        />
        {args.source && (
          <Text
            accessibilityLiveRegion="polite"
            className="text-semantic-fg-base font-sans"
          >
            {status}
          </Text>
        )}
      </View>
    );
  },
} satisfies Meta<typeof Avatar>;

type Story = StoryObj<typeof meta>;

const Initial: Story = {};
const Image: Story = { args: { name: "Alex", source: portrait } };
const Icon: Story = {
  args: { name: "Guest", fallback: "icon" },
};

const AllSizes: Story = {
  render: () => (
    <View className="gap-space-3 items-center">
      <View className="gap-space-3 flex-row items-center">
        <Text className="text-semantic-fg-base w-10 font-sans">Size</Text>
        {["Image", "Initial", "Icon"].map((label) => (
          <Text
            key={label}
            className="text-semantic-fg-base w-20 text-center font-sans"
          >
            {label}
          </Text>
        ))}
      </View>
      {sizes.map((size) => (
        <View key={size} className="gap-space-3 flex-row items-center">
          <Text className="text-semantic-fg-base w-10 font-sans">{size}</Text>
          <View className="w-20 items-center">
            <Avatar size={size} name={`Alex, ${size}`} source={portrait} />
          </View>
          <View className="w-20 items-center">
            <Avatar size={size} name={`Nora, ${size}`} />
          </View>
          <View className="w-20 items-center">
            <Avatar size={size} name={`Guest, ${size}`} fallback="icon" />
          </View>
        </View>
      ))}
    </View>
  ),
};

const ImageFailure: Story = { args: { source: brokenImage } };
const IconAfterFailure: Story = {
  args: {
    name: undefined,
    accessibilityLabel: "Guest profile",
    source: brokenImage,
  },
};

const ImageRecovery: Story = {
  render: function Render(args) {
    const [source, setSource] = useState<ImageSourcePropType | undefined>(
      portrait,
    );
    const [status, setStatus] = useState("Loading image");

    return (
      <View className="gap-space-4 items-center">
        <Avatar
          {...args}
          source={source}
          onLoad={(event) => {
            setStatus("Image loaded");
            args.onLoad?.(event);
          }}
          onError={(event) => {
            setStatus("Image failed: initial shown");
            args.onError?.(event);
          }}
        />
        <Text
          accessibilityLiveRegion="polite"
          className="text-semantic-fg-base font-sans"
        >
          {status}
        </Text>
        {(
          [
            ["Break image", brokenImage, "Loading broken image"],
            ["Restore image", portrait, "Loading replacement image"],
            ["Remove image", undefined, "Image removed: initial shown"],
          ] as const
        ).map(([label, nextSource, nextStatus]) => (
          <Pressable
            key={label}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ disabled: source === nextSource }}
            disabled={source === nextSource}
            className="bg-semantic-accent-subtle px-space-4 py-space-3"
            style={{ opacity: source === nextSource ? 0.5 : 1 }}
            onPress={() => {
              setStatus(nextStatus);
              setSource(nextSource);
            }}
          >
            <Text className="text-semantic-accent-moderate font-sans">
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  },
};

export default meta;
export {
  Initial,
  Image,
  Icon,
  AllSizes,
  ImageFailure,
  IconAfterFailure,
  ImageRecovery,
};
