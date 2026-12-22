// Learn more: https://docs.expo.dev/guides/monorepos/
const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const {
  withStorybook,
} = require("@storybook/react-native/metro/withStorybook");
const { withNativewind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
const workspaceRoot = path.resolve(__dirname, "../..");

// Expo only consumes validators and theme tokens from the workspace at runtime.
const requiredWatchFolders = new Set([
  path.join(workspaceRoot, "packages/validators"),
  path.join(workspaceRoot, "tooling/tailwind"),
]);
config.watchFolders = config.watchFolders.filter((folder) =>
  requiredWatchFolders.has(folder),
);

// Native build output can exhaust Windows file handles while Metro watches the workspace.
config.resolver.blockList = [
  ...[config.resolver.blockList ?? []].flat(),
  /[\\/](?:\.next|\.cxx|\.gradle)(?:[\\/]|$)/,
  /[\\/]android[\\/](?:.*[\\/])?build(?:[\\/]|$)/,
  /[\\/]ios[\\/](?:Pods|build)(?:[\\/]|$)/,
  /[\\/]node_modules[\\/]\.pnpm[\\/][^\\/]+[\\/]node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]+[\\/](?:android|ios)(?:[\\/]|$)/,
];

/** @type {import('expo/metro-config').MetroConfig} */
module.exports = withStorybook(withNativewind(config), {
  // Off unless explicitly requested, so `pnpm dev` and production builds never
  // bundle Storybook. `pnpm -F @acme/expo storybook` sets the flag.
  enabled: process.env.EXPO_PUBLIC_STORYBOOK_ENABLED === "true",
  configPath: path.resolve(__dirname, ".rnstorybook"),
});
