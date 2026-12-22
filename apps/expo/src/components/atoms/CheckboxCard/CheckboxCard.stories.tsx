import type { Meta, StoryObj } from "@storybook/react-native";
import { useEffect, useState } from "react";
import { Image, View } from "react-native";
import { action } from "storybook/actions";

import circle from "../../assets/checkboxCard/circle.png";
import diamond from "../../assets/checkboxCard/diamond.png";
import { CheckboxCard } from "./CheckboxCard";

const meta = {
  title: "Atoms/CheckboxCard",
  component: CheckboxCard,
  args: {
    title: "Learn for free",
    description: "Core learning features, with ads",
    isSelected: false,
    leadingArtwork: "none",
    onCheckedChange: action("onCheckedChange"),
  },
  argTypes: { artwork: { control: false } },
  render: function Render(args) {
    const [isSelected, setIsSelected] = useState(args.isSelected ?? false);
    useEffect(() => setIsSelected(args.isSelected ?? false), [args.isSelected]);
    return (
      <CheckboxCard
        {...args}
        isSelected={isSelected}
        onCheckedChange={(value) => {
          setIsSelected(value);
          args.onCheckedChange?.(value);
        }}
      />
    );
  },
} satisfies Meta<typeof CheckboxCard>;

type Story = StoryObj<typeof meta>;
const Deselected: Story = {};
const Selected: Story = { args: { isSelected: true } };
const WithIcon: Story = { args: { leadingArtwork: "icon" } };
const SelectedWithIcon: Story = {
  args: { isSelected: true, leadingArtwork: "icon" },
};
const WithImage: Story = {
  args: {
    leadingArtwork: "image",
    artwork: (
      <Image
        source={circle}
        resizeMode="contain"
        className="w-component-checkbox-card-image-size h-component-checkbox-card-image-size"
      />
    ),
  },
};
const Disabled: Story = { args: { isDisabled: true } };
const DisabledSelected: Story = {
  args: { isSelected: true, isDisabled: true },
};
const TitleOnly: Story = { args: { description: "" } };
const LongContent: Story = {
  args: {
    title: "Find a clear starting point for your next shared project",
    description:
      "Collect ideas, compare the options with your team and keep the decisions in one place, at your own pace.",
    leadingArtwork: "icon",
  },
};
const MultipleSelection: Story = {
  render: function Render() {
    const [selected, setSelected] = useState<string[]>([]);
    return (
      <View className="gap-space-4">
        {["Weekly summary", "Product news", "Team mentions"].map((title) => (
          <CheckboxCard
            key={title}
            title={title}
            isSelected={selected.includes(title)}
            onCheckedChange={(checked) =>
              setSelected((values) =>
                checked
                  ? [...values, title]
                  : values.filter((value) => value !== title),
              )
            }
          />
        ))}
      </View>
    );
  },
};

const SingleChoice: Story = {
  render: function Render() {
    const [selected, setSelected] = useState("Team");
    return (
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="Account purpose"
        className="gap-space-8"
      >
        {[
          {
            title: "Personal",
            description:
              "Plan your own work and keep your notes and files in one place.",
            image: circle,
          },
          {
            title: "Team",
            description:
              "Share projects with your teammates and follow the progress of each task together.",
            image: diamond,
          },
        ].map((option) => (
          <CheckboxCard
            key={option.title}
            title={option.title}
            description={option.description}
            selectionMode="single"
            isSelected={selected === option.title}
            onCheckedChange={() => setSelected(option.title)}
            leadingArtwork="image"
            artwork={
              <Image
                source={option.image}
                resizeMode="contain"
                style={{ width: 58, height: 58 }}
              />
            }
          />
        ))}
      </View>
    );
  },
};
const SingleChoiceDisabled: Story = {
  args: {
    title: "Standard",
    description: "This option is not available yet.",
    isSelected: false,
    isDisabled: true,
    selectionMode: "single",
    leadingArtwork: "image",
    artwork: (
      <Image
        source={diamond}
        resizeMode="contain"
        style={{ width: 57.6, height: 57.6 }}
      />
    ),
  },
};
const SingleChoiceSelected: Story = {
  args: {
    title: "Express",
    description: "This option is ready to use.",
    isSelected: true,
    selectionMode: "single",
    leadingArtwork: "image",
    artwork: (
      <Image
        source={circle}
        resizeMode="contain"
        style={{ width: 46, height: 46 }}
      />
    ),
  },
};

export default meta;
export {
  Deselected,
  Selected,
  WithIcon,
  SelectedWithIcon,
  WithImage,
  Disabled,
  DisabledSelected,
  TitleOnly,
  LongContent,
  MultipleSelection,
  SingleChoice,
  SingleChoiceDisabled,
  SingleChoiceSelected,
};
