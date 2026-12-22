/** @type {import('jest').Config} */
module.exports = {
  preset: "jest-expo",
  // All Expo peer instances must skip the development socket in component tests.
  moduleNameMapper: {
    "^\\./async-require/messageSocket$": "<rootDir>/jest.metro-socket.cjs",
  },
  // Mocks for native modules that jest-expo does not mock itself.
  setupFiles: ["<rootDir>/jest.setup.ts"],
  // Leave CPU and memory for Storybook when Turbo runs both suites together.
  maxWorkers: 2,
  // Cold React Native transforms can exceed Jest's 5s default on CI. A Jest
  // config change invalidates the restored transform cache, and the first
  // test of a file then pays the full transform cost (up to ~50s on CI).
  testTimeout: 60_000,
  // CI restores this directory so React Native transforms survive between runs.
  cacheDirectory: "<rootDir>/.cache/jest",
  // Reanimated resolves its native worklets entry through this Jest resolver.
  resolver: "react-native-worklets/jest/resolver",
  // Storybook's generated runtime and Expo build files are not test sources.
  testPathIgnorePatterns: ["/node_modules/", "/.rnstorybook/", "/.expo/"],
};
