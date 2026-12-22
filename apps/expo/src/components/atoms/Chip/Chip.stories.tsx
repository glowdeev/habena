import type { Meta, StoryObj } from "@storybook/react-native";
import type { ImageSourcePropType } from "react-native";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { action } from "storybook/actions";

import type { ChipProps, ChipVariant } from "./Chip";
import avatar from "../../assets/avatars/portrait.png";
import { Chip } from "./Chip";

interface ChipSetProps {
  variant: ChipVariant;
  isFullWidth?: boolean;
  avatarSource?: ImageSourcePropType;
}

const meta = {
  title: "Atoms/Chip",
  component: Chip,
  args: {
    label: "Label",
    variant: "filled",
    iconPosition: "none",
    isSelected: false,
    isInvalid: false,
    isDisabled: false,
    isSkeleton: false,
    isFullWidth: false,
    onPress: action("onPress"),
    onSelectedChange: action("onSelectedChange"),
  },
  argTypes: {
    variant: { control: "select", options: ["filled", "outlined", "neutral"] },
    iconPosition: {
      control: "select",
      options: ["none", "leading", "trailing"],
    },
    icon: { control: false },
    avatar: { control: false },
  },
  render: function Render(args) {
    const [isSelected, setIsSelected] = useState(args.isSelected ?? false);
    return (
      <View className="w-full">
        <Chip
          {...args}
          isSelected={isSelected}
          onSelectedChange={(value) => {
            setIsSelected(value);
            args.onSelectedChange?.(value);
          }}
        />
      </View>
    );
  },
} satisfies Meta<typeof Chip>;

type Story = StoryObj<typeof meta>;

function SelectableChip(props: ChipProps) {
  const [isSelected, setIsSelected] = useState(props.isSelected ?? false);
  return (
    <Chip
      {...props}
      isSelected={isSelected}
      onSelectedChange={(value) => {
        setIsSelected(value);
        action("onSelectedChange")(value);
      }}
    />
  );
}

function ChipSet({ variant, isFullWidth = false, avatarSource }: ChipSetProps) {
  const positions = avatarSource
    ? (["none", "trailing"] as const)
    : (["none", "leading", "trailing"] as const);
  const stateProps = [
    { title: "Error", isInvalid: true },
    { title: "Disabled", isDisabled: true },
  ];
  const chipProps = (
    iconPosition: (typeof positions)[number],
    extra: Partial<ChipProps> = {},
  ): ChipProps =>
    avatarSource
      ? {
          label: "James",
          variant,
          avatar: avatarSource,
          iconPosition: iconPosition === "leading" ? "none" : iconPosition,
          isSelected: extra.isSelected,
          isInvalid: extra.isInvalid,
          isDisabled: extra.isDisabled,
          isSkeleton: extra.isSkeleton,
        }
      : {
          label: "Label",
          variant,
          isFullWidth,
          iconPosition,
          isSelected: extra.isSelected,
          isInvalid: extra.isInvalid,
          isDisabled: extra.isDisabled,
          isSkeleton: extra.isSkeleton,
        };
  const row = isFullWidth ? "gap-space-2" : "gap-space-2 flex-row flex-wrap";

  return (
    <ScrollView contentContainerClassName="gap-space-4 p-space-2">
      {([false, true] as const).map((isSelected) => (
        <View key={String(isSelected)} className="gap-space-2">
          <Text className="text-semantic-fg-base font-sans">
            {isSelected ? "Is Active: True" : "Is Active: False"}
          </Text>
          <View className={row}>
            {positions.map((position) => (
              <SelectableChip
                key={position}
                {...chipProps(position, { isSelected })}
              />
            ))}
          </View>
        </View>
      ))}
      {stateProps.map(({ title, ...state }) => (
        <View key={title} className="gap-space-2">
          <Text className="text-semantic-fg-base font-sans">{title}</Text>
          <View className={row}>
            {positions.map((position) => (
              <Chip key={position} {...chipProps(position, state)} />
            ))}
          </View>
        </View>
      ))}
      <View className="gap-space-2">
        <Text className="text-semantic-fg-base font-sans">Skeleton</Text>
        <Chip {...chipProps("none", { isSkeleton: true })} />
      </View>
    </ScrollView>
  );
}

const Default: Story = {};

const Filled: Story = {
  render: () => <ChipSet variant="filled" />,
};

const Outlined: Story = {
  render: () => <ChipSet variant="outlined" />,
};

const FilledFullWidth: Story = {
  render: () => <ChipSet variant="filled" isFullWidth />,
};

const OutlineFullWidth: Story = {
  render: () => <ChipSet variant="outlined" isFullWidth />,
};

const FilledWithAvatar: Story = {
  render: () => <ChipSet variant="filled" avatarSource={avatar} />,
};

const OutlinedWithAvatar: Story = {
  render: () => <ChipSet variant="outlined" avatarSource={avatar} />,
};

const Invalid: Story = { args: { label: "Size", isInvalid: true } };

const Disabled: Story = {
  args: { label: "Unavailable", isDisabled: true, iconPosition: "leading" },
};

const Skeleton: Story = { args: { isSkeleton: true } };

const Overflow: Story = {
  render: () => (
    <View className="gap-space-4 w-full">
      <View className="w-[180px]">
        <Chip
          label="A very long progressive rock music filter"
          iconPosition="trailing"
        />
      </View>
      <Chip
        label="A very long progressive rock music filter"
        isFullWidth
        iconPosition="leading"
      />
    </View>
  ),
};

const Neutral: Story = { args: { variant: "neutral", label: "Most popular" } };

export default meta;
export {
  Default,
  Filled,
  Outlined,
  FilledFullWidth,
  OutlineFullWidth,
  FilledWithAvatar,
  OutlinedWithAvatar,
  Invalid,
  Disabled,
  Skeleton,
  Overflow,
  Neutral,
};
