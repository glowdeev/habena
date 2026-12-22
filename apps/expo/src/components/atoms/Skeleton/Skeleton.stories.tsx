import type { Meta, StoryObj } from "@storybook/react-native";
import { ScrollView, Text, View } from "react-native";

import type {
  SkeletonCircleSize,
  SkeletonImageSize,
  SkeletonRectanglesSize,
} from "./Skeleton";
import { Skeleton } from "./Skeleton";

const rectanglesSizes: SkeletonRectanglesSize[] = [
  "display",
  "heading",
  "body",
  "fullWidthButton",
  "regularButton",
];
const imageSizes: SkeletonImageSize[] = [
  "1:1",
  "3:2",
  "2:3",
  "4:3",
  "3:4",
  "5:4",
  "4:5",
  "16:9",
  "9:16",
];
const circleSizes: SkeletonCircleSize[] = ["xs", "sm", "md", "lg", "xl", "2xl"];

const meta = {
  title: "Atoms/Skeleton",
  component: Skeleton,
} satisfies Meta<typeof Skeleton>;
type Story = StoryObj<typeof meta>;
const RectanglesDisplay: Story = { args: { size: "display" } };
const RectanglesHeading: Story = { args: { size: "heading" } };
const RectanglesBody: Story = { args: { size: "body" } };
const RectanglesFullWidthButton: Story = { args: { size: "fullWidthButton" } };
const RectanglesRegularButton: Story = { args: { size: "regularButton" } };
const RectanglesAllSizes: Story = {
  render: () => (
    <View className="gap-space-4">
      {rectanglesSizes.map((size) => (
        <View key={size} className="gap-space-2">
          <Text className="text-semantic-fg-base font-sans">{size}</Text>
          <Skeleton size={size} />
        </View>
      ))}
    </View>
  ),
};
const Image: Story = {
  args: { variant: "image", size: "1:1" },
};
const ImageAllSizes: Story = {
  render: () => (
    <ScrollView contentContainerClassName="gap-space-4 py-space-4">
      {imageSizes.map((size) => (
        <View key={size} className="gap-space-2">
          <Text className="text-semantic-fg-base font-sans">{size}</Text>
          <Skeleton variant="image" size={size} />
        </View>
      ))}
    </ScrollView>
  ),
};
const Circle: Story = {
  args: { variant: "circle", size: "xs" },
};
const CircleAllSizes: Story = {
  render: () => (
    <View className="gap-space-4 flex-row flex-wrap items-center">
      {circleSizes.map((size) => (
        <Skeleton key={size} variant="circle" size={size} />
      ))}
    </View>
  ),
};
const ProfilePlaceholder: Story = {
  render: () => (
    <View
      className="gap-space-4"
      accessible
      accessibilityLabel="Loading"
      accessibilityState={{ busy: true }}
    >
      <View className="gap-space-4 flex-row items-center">
        <Skeleton variant="circle" size="xl" />
        <View className="gap-space-2 flex-1">
          <Skeleton size="body" width="70%" />
          <Skeleton size="body" width="45%" />
        </View>
      </View>
      <Skeleton variant="image" size="16:9" />
      <Skeleton size="heading" width="80%" />
      <Skeleton size="body" />
      <Skeleton size="body" width="60%" />
      <Skeleton size="fullWidthButton" />
    </View>
  ),
};

export default meta;
export {
  RectanglesDisplay,
  RectanglesHeading,
  RectanglesBody,
  RectanglesFullWidthButton,
  RectanglesRegularButton,
  RectanglesAllSizes,
  Image,
  ImageAllSizes,
  Circle,
  CircleAllSizes,
  ProfilePlaceholder,
};
