import type * as Expo from "expo";
import type { ReactNode } from "react";
import type * as ReactNative from "react-native";
import type * as SafeAreaContext from "react-native-safe-area-context";
import { Text } from "react-native";
import { ExpoRoot } from "expo-router";
import { getMockContext } from "expo-router/testing-library";
import { render, screen } from "@testing-library/react-native";

import RootLayout from "./app/_layout";

jest.mock("./utils/api", () => ({
  queryClient: { mount: jest.fn(), unmount: jest.fn() },
}));
jest.mock("./styles.css", () => ({}));
// The Reanimated mock below has no Keyframe; routing tests do not need toasts.
jest.mock("./context/ContextToast", () => ({
  ProviderToast: ({ children }: { children: ReactNode }) => children,
}));
jest.mock("expo", () => {
  const expo = jest.requireActual<typeof Expo>("expo");
  const { View } = jest.requireActual<typeof ReactNative>("react-native");

  return {
    ...expo,
    requireNativeView: (moduleName: string, viewName?: string) =>
      moduleName === "ExpoRouterToolbarModule"
        ? View
        : expo.requireNativeView(moduleName, viewName),
  };
});
// Expo Router's iOS stack loads Liquid Glass before rendering any routes.
jest.mock(
  require.resolve("expo-glass-effect", {
    paths: [require.resolve("expo-router")],
  }),
  () => ({ isLiquidGlassAvailable: () => false }),
);
jest.mock("react-native-reanimated/mock", () => ({
  default: {},
  useReducedMotion: () => true,
}));
jest.mock(
  "react-native-safe-area-context",
  () =>
    jest.requireActual<{ default: typeof SafeAreaContext }>(
      "react-native-safe-area-context/jest/mock",
    ).default,
);

function EntryRoute() {
  return <Text>Entry route</Text>;
}

function DetailRoute() {
  return <Text>Detail route</Text>;
}

const routes = getMockContext({
  _layout: RootLayout,
  index: EntryRoute,
  "detail/[id]": DetailRoute,
});

it.each([
  ["/", "Entry route"],
  ["/detail/1", "Detail route"],
])("renders %s inside the root layout", async (path, label) => {
  await render(<ExpoRoot context={routes} location={path} />);
  expect(await screen.findByText(label)).toBeOnTheScreen();
});
