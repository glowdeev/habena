import type { Meta, StoryObj } from "@storybook/react-native";
import { ScrollView, Text, View } from "react-native";

import { getTokenValue } from "@acme/tailwind-config/tokens";

import * as icons from "./index";

const meta = {
  title: "Foundations/Icons",
  component: icons.IconOutlineCircle,
} satisfies Meta<typeof icons.IconOutlineCircle>;

type Story = StoryObj<typeof meta>;

const modes = ["light", "dark"] as const;
const sizes = [16, 24, 32];
const iconGroups = ["Outline", "Solid", "Social"] as const;

const Library: Story = {
  render: () => (
    <ScrollView contentContainerClassName="gap-space-6 p-space-4">
      <Text className="text-typography-font-size-sm text-semantic-fg-base font-sans">
        Native icons from the shared library. Each row shows light and dark
        surfaces; white brand variants appear on dark surfaces.
      </Text>
      {iconGroups.map((group) => (
        <View key={group} className="gap-space-3">
          <Text className="text-typography-font-size-lg font-typography-font-weight-bold text-semantic-fg-base font-sans">
            {group}
          </Text>
          {Object.entries(icons)
            .filter(([name]) => name.startsWith(`Icon${group}`))
            .map(([name, Icon]) => (
              <View key={name} className="gap-space-2">
                <Text className="text-typography-font-size-sm text-semantic-fg-base font-sans">
                  {name.replace(`Icon${group}`, "")}
                </Text>
                <View className="gap-space-2 flex-row">
                  {modes.map((mode) => (
                    <View
                      key={mode}
                      className="p-space-3 flex-1 items-center"
                      style={{
                        backgroundColor: getTokenValue(
                          "semantic/bg/canvas",
                          mode,
                        ),
                      }}
                    >
                      <Icon
                        size={24}
                        color={getTokenValue("semantic/fg/base", mode)}
                      />
                    </View>
                  ))}
                </View>
              </View>
            ))}
        </View>
      ))}
    </ScrollView>
  ),
};

const SizesAndBrandColors: Story = {
  render: () => (
    <ScrollView contentContainerClassName="gap-space-4 p-space-4">
      <Text className="text-typography-font-size-sm text-semantic-fg-base font-sans">
        Sizes 16, 24, and 32. Brand colors and Google clipping remain consistent
        when multiple instances are visible together.
      </Text>
      {modes.map((mode) => (
        <View
          key={mode}
          className="gap-space-4 p-space-4"
          style={{ backgroundColor: getTokenValue("semantic/bg/canvas", mode) }}
        >
          <Text
            className="text-typography-font-size-sm font-sans"
            style={{ color: getTokenValue("semantic/fg/base", mode) }}
          >
            {mode === "light" ? "Light" : "Dark"}
          </Text>
          {sizes.map((size) => (
            <View key={size} className="gap-space-4 flex-row items-center">
              <Text
                className="text-typography-font-size-sm w-8 font-sans"
                style={{ color: getTokenValue("semantic/fg/base", mode) }}
              >
                {size}
              </Text>
              <icons.IconOutlineSearch
                size={size}
                color={getTokenValue("semantic/fg/base", mode)}
              />
              <icons.IconSolidCircle
                size={size}
                color={getTokenValue("semantic/fg/base", mode)}
              />
              <icons.IconSocialButtonGoogle size={size} />
              {mode === "light" ? (
                <icons.IconSocialButtonApple size={size} />
              ) : (
                <icons.IconSocialButtonAppleWhite size={size} />
              )}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  ),
};

export default meta;
export { Library, SizesAndBrandColors };
