import { defineConfig } from "eslint/config";

import { baseConfig } from "@acme/eslint-config/base";
import { reactConfig } from "@acme/eslint-config/react";

export default defineConfig(
  {
    // .rnstorybook is outside the tsconfig include — it imports a file Metro
    // generates at runtime, so it cannot be part of the typed program.
    ignores: [".expo/**", "expo-plugins/**", ".rnstorybook/**"],
  },
  baseConfig,
  reactConfig,
);
