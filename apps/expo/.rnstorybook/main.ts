import type { StorybookConfig } from "@storybook/react-native";

const config: StorybookConfig = {
  // Stories live beside the component, at whatever atomic level it sits in.
  stories: ["../src/components/**/*.stories.@(ts|tsx)"],
  // `addons` is deprecated for on-device config — it is evaluated as a preset
  // during server-side operations like `extract`. `deviceAddons` is merged into
  // storybook.requires and loaded only on the device.
  deviceAddons: [
    "@storybook/addon-ondevice-controls",
    "@storybook/addon-ondevice-actions",
  ],
};

export default config;
