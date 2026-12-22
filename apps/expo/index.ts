import { Appearance } from "react-native";

// Boots into Storybook instead of the app when the flag is set. Metro strips
// Storybook from the bundle entirely when it is not, so this costs nothing in
// a normal or production build.
//
// require() is deliberate: the branch must be resolved at runtime, and an
// import would pull both entries into the bundle.
/* eslint-disable @typescript-eslint/no-require-imports */
if (process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true") {
  require("./.rnstorybook");
} else {
  Appearance.setColorScheme("light");
  require("expo-router/entry");
}
