import type * as ReactNative from "react-native";

// expo-blur ships no Jest mock. jest-expo then falls back to the real native
// view manager, which throws outside a native app on some machines (CI).
// A plain View keeps the layout and children of every blurred surface.
jest.mock("expo-blur", () => {
  const { View } = jest.requireActual<typeof ReactNative>("react-native");
  return { BlurView: View };
});
