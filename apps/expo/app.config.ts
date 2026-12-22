import type { ConfigContext, ExpoConfig } from "expo/config";

import { getTokenValue } from "@acme/tailwind-config/tokens";

const appLogo = "./assets/logo.png";

// Set `owner` and `extra.eas.projectId` here after `eas init` links the
// project to an Expo account.
const createExpoConfig = ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Acme",
  slug: "acme-app",
  scheme: "acme",
  version: "0.1.0",
  icon: appLogo,
  orientation: "portrait",
  userInterfaceStyle: "light",
  updates: {
    fallbackToCacheTimeout: 0,
  },
  assetBundlePatterns: ["**/*"],
  ios: {
    bundleIdentifier: "com.acme.app",
    supportsTablet: true,
  },
  android: {
    package: "com.acme.app",
  },
  experiments: {
    tsconfigPaths: true,
    typedRoutes: true,
    reactCanary: true,
    reactCompiler: true,
  },
  plugins: [
    "expo-router",
    [
      "expo-font",
      {
        android: {
          fonts: [
            {
              fontFamily: "Plus Jakarta Sans",
              fontDefinitions: [
                {
                  path: "../../tooling/tailwind/fonts/PlusJakartaSans-Light.ttf",
                  weight: 300,
                },
                {
                  path: "../../tooling/tailwind/fonts/PlusJakartaSans-Regular.ttf",
                  weight: 400,
                },
                {
                  path: "../../tooling/tailwind/fonts/PlusJakartaSans-Medium.ttf",
                  weight: 500,
                },
                {
                  path: "../../tooling/tailwind/fonts/PlusJakartaSans-SemiBold.ttf",
                  weight: 600,
                },
                {
                  path: "../../tooling/tailwind/fonts/PlusJakartaSans-Bold.ttf",
                  weight: 700,
                },
              ],
            },
          ],
        },
        ios: {
          fonts: [
            "../../tooling/tailwind/fonts/PlusJakartaSans-Light.ttf",
            "../../tooling/tailwind/fonts/PlusJakartaSans-Regular.ttf",
            "../../tooling/tailwind/fonts/PlusJakartaSans-Medium.ttf",
            "../../tooling/tailwind/fonts/PlusJakartaSans-SemiBold.ttf",
            "../../tooling/tailwind/fonts/PlusJakartaSans-Bold.ttf",
          ],
        },
      },
    ],
    "expo-secure-store",
    "expo-web-browser",
    // Required by @storybook/addon-ondevice-controls.
    "@react-native-community/datetimepicker",
    [
      "expo-splash-screen",
      {
        image: appLogo,
        imageWidth: 160,
        resizeMode: "contain",
        backgroundColor: getTokenValue("semantic/bg/canvas", "light"),
      },
    ],
  ],
});

export { createExpoConfig as default };
